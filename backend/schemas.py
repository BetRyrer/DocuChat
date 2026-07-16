from pydantic import BaseModel


class DocumentUploadResponse(BaseModel):
    id: int
    filename: str


class SummarizeResponse(BaseModel):
    document_id: int
    filename: str
    summary: str


class AskRequest(BaseModel):
    question: str


class AskResponse(BaseModel):
    document_id: int
    filename: str
    question: str
    answer: str
