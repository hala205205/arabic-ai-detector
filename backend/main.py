from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from auth import login_user, authenticated_db
from model_api import classify_with_api


app = FastAPI(
    title="Arabic AI Text Detector",
    description="Cloud-Based Arabic AI Text Detection Service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"]
)

# Request Models

class LoginInput(BaseModel):
    email: str
    password: str


class TextInput(BaseModel):
    text: str


class NotesInput(BaseModel):
    notes: str


# Health Check

@app.get("/health")
def health():
    return {"status": "ok"}


# Authentication

@app.post("/login")
def login(data: LoginInput):
    return login_user(data.email, data.password)


# CREATE

@app.post("/checks", status_code=201)
def create_check(
    data: TextInput,
    db=Depends(authenticated_db)
):
    text = data.text.strip()

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty"
        )

    try:
        prediction = classify_with_api(text)

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI service unavailable"
        )

    result = db.table("checks").insert({
        "text": text,
        "prediction": prediction["prediction"],
        "score": prediction["score"],
        "notes": ""
    }).execute()

    return result.data[0]


# READ

@app.get("/checks")
def read_checks(db=Depends(authenticated_db)):

    result = (
        db.table("checks")
        .select("*")
        .order("created_at", desc=True)
        .execute()
    )

    return result.data


# UPDATE

@app.put("/checks/{record_id}/note")
def update_note(
    record_id: int,
    data: NotesInput,
    db=Depends(authenticated_db)
):
    result = (
        db.table("checks")
        .update({"notes": data.notes})
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Record not found"
        )

    return result.data[0]


# DELETE

@app.delete("/checks/{record_id}")
def delete_check(
    record_id: int,
    db=Depends(authenticated_db)
):
    result = (
        db.table("checks")
        .delete()
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=404,
            detail="Record not found"
        )

    return {"message": "Deleted successfully"}