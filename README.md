# Cloud-Based Arabic AI Text Detection Service

## Project Overview

A cloud-based application that detects whether Arabic text
is AI-generated or human-written using a pretrained AraBERT
model hosted on Hugging Face.

The application supports authentication, text classification,
analysis history, reviewer notes, and CRUD operations.

## Technologies

- Python 3.10
- FastAPI
- Hugging Face API (AraBERT)
- Supabase PostgreSQL
- Supabase Authentication
- Docker
- HTML, CSS, JavaScript

## Environment Variables

Create a .env file inside the backend directory:

- SUPABASE_URL
- SUPABASE_KEY
- HF_SPACE_ID

Use .env.example as a reference.

## Local Installation

    cd backend
    python -m venv .venv
    .venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt

## Run the Backend

    python -m uvicorn main:app --host 0.0.0.0 --port 8000

API Documentation:
http://localhost:8000/docs

Health Check:
http://localhost:8000/health

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| POST | /login | User authentication |
| POST | /checks | Analyze and save text |
| GET | /checks | Retrieve analysis history |
| PUT | /checks/{record_id}/note | Update reviewer notes |
| DELETE | /checks/{record_id} | Delete a record |

## Docker Deployment

Run the following commands from the project root:

    docker build -t arabic-ai-detector ./backend

    docker run --env-file backend/.env -p 8000:8000 arabic-ai-detector

Container port: 8000

The cloud hosting platform must provide the required
environment variables.

## Security

- Supabase Authentication
- Bearer Token Authorization
- Row Level Security (RLS) configured in Supabase
- Environment variables excluded from GitHub and Docker images

## Limitations

- Dependency on external AI service availability.
- Model input length limited to 512 tokens.
- Classification confidence does not guarantee correctness.
- Sensitive or personal text should not be submitted.

## AI Model

Hugging Face Space:
https://huggingface.co/spaces/nawaf11570/arabic-ai-text-detector

Model: AraBERT

## Project Status

Backend implemented and core API operations tested locally.
Frontend integration and cloud deployment are pending.

