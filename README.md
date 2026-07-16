# DocuChat

Application web permettant d'uploader un document (PDF ou texte), d'en obtenir un résumé structuré, puis de poser des questions sur son contenu — le tout propulsé par l'IA générative de Google (Gemini).

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColorWhite" alt="Vite" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
</p>

## Fonctionnalités

- Upload de documents `.pdf` ou `.txt` (extraction automatique du texte)
- Résumé structuré généré par IA (idée générale + points clés)
- Questions/réponses sur le contenu du document, avec historique de conversation
- Réponses basées uniquement sur le document fourni (le modèle indique explicitement quand une information n'y figure pas)

## Stack technique

| Côté | Technologies |
|---|---|
| **Backend** | Python, FastAPI, SQLAlchemy, SQLite, pypdf, google-genai (Gemini) |
| **Frontend** | React, TypeScript, HTML5, Vite, Tailwind CSS, react-markdown |
| **Infra** | Docker, Docker Compose |

## Structure du projet

```
docuchat/
├── backend/
│   ├── main.py            # Routes FastAPI (/upload, /summarize, /ask)
│   ├── database.py         # Configuration SQLAlchemy
│   ├── models.py            # Modèle de données Document
│   ├── schemas.py           # Schémas Pydantic
│   ├── llm.py                 # Client Google Gemini
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/    # UploadForm, SummaryPanel, AskPanel, Card, Markdown, Spinner, ErrorBanner
│   │   ├── api.ts            # Client HTTP typé vers l'API
│   │   ├── types.ts          # Types partagés avec les schémas backend
│   │   └── App.tsx
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Démarrage rapide (Docker)

Prérequis : [Docker](https://docs.docker.com/get-docker/) et [Docker Compose](https://docs.docker.com/compose/).

```bash
git clone <url-du-repo>
cd docuchat

cp backend/.env.example backend/.env
# éditer backend/.env et renseigner GOOGLE_API_KEY

docker compose up --build
```

- Frontend : http://localhost:5173
- API + documentation interactive : http://localhost:8000/docs

Le code backend et frontend est monté en volume : les modifications sont prises en compte à chaud (`--reload` / HMR Vite). La base SQLite est persistée dans `backend/documents.db` sur la machine hôte.

```bash
docker compose down   # arrêter les conteneurs
```

### Obtenir une clé API Gemini (gratuite)

1. https://aistudio.google.com/apikey
2. Se connecter avec un compte Google
3. **Create API key** (aucune carte bancaire requise pour le tier gratuit)
4. Coller la clé dans `backend/.env`

> Le tier gratuit a un quota limité par modèle (ex. 20 requêtes/jour) — suffisant pour un usage de développement normal.

## Démarrage sans Docker (développement local)

**Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # renseigner GOOGLE_API_KEY
uvicorn main:app --reload
```

**Frontend** (autre terminal)
```bash
cd frontend
npm install
cp .env.example .env            # VITE_API_URL=http://localhost:8000
npm run dev
```

## API

| Endpoint | Description |
|---|---|
| `POST /upload` | Upload d'un fichier `.pdf`/`.txt`, extraction et stockage du texte. Renvoie `{id, filename}`. |
| `POST /summarize/{document_id}` | Génère un résumé structuré du document. |
| `POST /ask/{document_id}` | Répond à une question (`{"question": "..."}`) à partir du contenu du document. |

Codes d'erreur : `400` (entrée invalide), `404` (document introuvable), `502` (erreur de l'API Gemini, ex. quota dépassé).

## Configuration

| Variable / constante | Emplacement | Rôle |
|---|---|---|
| `GOOGLE_API_KEY` | `backend/.env` | Clé API Gemini |
| `GEMINI_MODEL` | `backend/llm.py` | Modèle Gemini utilisé |
| `MAX_DOCUMENT_CHARS` | `backend/llm.py` | Taille max de document envoyée au LLM (troncature au-delà) |
| `CORS_ORIGINS` | `backend/main.py` | Origines autorisées pour le frontend |
| `VITE_API_URL` | `frontend/.env` | URL de l'API utilisée par le frontend |

## Déploiement

Pour un déploiement (ex. Railway) : déployer `backend/` et `frontend/` comme deux services séparés (ou piloter `docker-compose.yml` selon la plateforme), définir `GOOGLE_API_KEY` côté backend et `VITE_API_URL` côté frontend, et prévoir un volume persistant pour `documents.db` si la plateforme utilise un système de fichiers éphémère.
