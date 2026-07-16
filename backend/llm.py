import os

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

# Modèle Gemini utilisé pour tous les appels de l'application.
# Pour changer de modèle, modifie uniquement cette ligne.
# "gemini-flash-lite-latest" est un alias maintenu par Google, avec un quota
# gratuit séparé de "gemini-flash-latest" (utile si l'un des deux est épuisé).
GEMINI_MODEL = "gemini-flash-lite-latest"

# Limite de caractères envoyés au modèle pour le contenu d'un document.
# Évite de dépasser la fenêtre de contexte et garde le coût/latence raisonnables.
# ~100 000 caractères correspond à ~25 000 tokens.
MAX_DOCUMENT_CHARS = 100_000

# Le client est créé au premier appel (pas au chargement du module) pour que
# le reste de l'application puisse démarrer même sans clé API configurée.
_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        api_key = os.environ.get("GOOGLE_API_KEY")
        if not api_key:
            raise RuntimeError(
                "GOOGLE_API_KEY manquant. Ajoute-le dans ton fichier .env "
                "(clé gratuite sur https://aistudio.google.com/apikey)."
            )
        _client = genai.Client(api_key=api_key)
    return _client


def _truncate_document(text: str) -> str:
    if len(text) <= MAX_DOCUMENT_CHARS:
        return text
    return (
        text[:MAX_DOCUMENT_CHARS]
        + "\n\n[... document tronqué car trop long pour être envoyé en entier ...]"
    )


def ask_llm(
    prompt: str, document_text: str | None = None, max_tokens: int = 1024
) -> str:
    """Envoie un prompt à Gemini et renvoie sa réponse texte.

    Si document_text est fourni, il est inséré dans le prompt (et tronqué
    automatiquement s'il dépasse MAX_DOCUMENT_CHARS).
    """
    full_prompt = prompt
    if document_text is not None:
        full_prompt = (
            f"{prompt}\n\n<document>\n{_truncate_document(document_text)}\n</document>"
        )

    response = _get_client().models.generate_content(
        model=GEMINI_MODEL,
        contents=full_prompt,
        config=types.GenerateContentConfig(
            max_output_tokens=max_tokens,
            # Désactive le raisonnement interne ("thinking") : sans ça, le modèle
            # peut consommer tout le budget de tokens en réflexion et renvoyer
            # une réponse vide sur les prompts courts.
            thinking_config=types.ThinkingConfig(thinking_budget=0),
        ),
    )

    if not response.text:
        raise RuntimeError(
            "Gemini n'a renvoyé aucun texte "
            f"(finish_reason={response.candidates[0].finish_reason if response.candidates else '?'})."
        )

    return response.text
