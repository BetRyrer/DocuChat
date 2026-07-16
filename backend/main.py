import io
import os

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from sqlalchemy.orm import Session

import llm
from database import Base, engine, get_db
import models
from schemas import AskRequest, AskResponse, DocumentUploadResponse, SummarizeResponse

# Crée les tables manquantes au démarrage (ne touche pas aux tables existantes).
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DocuChat API",
    description="Upload de documents, résumé et questions/réponses via Google Gemini.",
    version="0.1.0",
)

# Le front (React/Vite) tourne sur une origine séparée (autre port, autre
# conteneur) : CORS_ORIGINS permet de whitelister son URL sans recompiler.
_cors_origins = os.environ.get(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in _cors_origins.split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPPORTED_EXTENSIONS = {"pdf", "txt"}


@app.get("/")
def root():
    return {"status": "ok", "message": "DocuChat API is running. See /docs."}


def _extract_text_from_pdf(raw_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(raw_bytes))
    pages_text = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages_text).strip()


@app.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    file: UploadFile = File(...), db: Session = Depends(get_db)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nom de fichier manquant.")

    extension = (
        file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    )
    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Format non supporté. Envoyez un fichier .pdf ou .txt.",
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Le fichier envoyé est vide.")

    if extension == "pdf":
        try:
            text = _extract_text_from_pdf(raw_bytes)
        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Impossible de lire ce PDF (fichier corrompu ou protégé).",
            )
    else:
        try:
            text = raw_bytes.decode("utf-8").strip()
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=400, detail="Le fichier .txt doit être encodé en UTF-8."
            )

    if not text:
        raise HTTPException(
            status_code=400, detail="Aucun texte n'a pu être extrait du document."
        )

    document = models.Document(filename=file.filename, content=text)
    db.add(document)
    db.commit()
    db.refresh(document)

    return DocumentUploadResponse(id=document.id, filename=document.filename)


SUMMARY_PROMPT = (
    "Tu es un assistant qui résume des documents pour un lecteur pressé. "
    "Rédige ta réponse en français, sous cette forme exacte :\n\n"
    "Résumé : (2 à 3 phrases résumant l'idée générale du document)\n\n"
    "Points clés :\n"
    "- (point clé 1)\n"
    "- (point clé 2)\n"
    "- ... (5 points maximum)\n\n"
    "N'invente aucune information absente du document."
)


@app.post("/summarize/{document_id}", response_model=SummarizeResponse)
def summarize_document(document_id: int, db: Session = Depends(get_db)):
    document = db.get(models.Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document introuvable.")

    try:
        summary = llm.ask_llm(SUMMARY_PROMPT, document_text=document.content)
    except Exception as e:
        raise HTTPException(
            status_code=502, detail=f"Erreur lors de l'appel au LLM : {e}"
        )

    return SummarizeResponse(
        document_id=document.id, filename=document.filename, summary=summary
    )


ASK_INSTRUCTION = (
    "Tu es un assistant qui répond à des questions uniquement à partir du "
    "document fourni ci-dessous. Si la réponse ne s'y trouve pas, dis-le "
    "clairement plutôt que d'inventer une réponse. Réponds en français, de "
    "façon concise."
)


@app.post("/ask/{document_id}", response_model=AskResponse)
def ask_question(
    document_id: int, request: AskRequest, db: Session = Depends(get_db)
):
    if not request.question.strip():
        raise HTTPException(
            status_code=400, detail="La question ne peut pas être vide."
        )

    document = db.get(models.Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document introuvable.")

    prompt = f"{ASK_INSTRUCTION}\n\nQuestion : {request.question}"

    try:
        answer = llm.ask_llm(prompt, document_text=document.content)
    except Exception as e:
        raise HTTPException(
            status_code=502, detail=f"Erreur lors de l'appel au LLM : {e}"
        )

    return AskResponse(
        document_id=document.id,
        filename=document.filename,
        question=request.question,
        answer=answer,
    )
