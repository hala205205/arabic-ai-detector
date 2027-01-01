# Cloud-Based Arabic AI Text Detection Service

## Project Overview

A cloud-based application designed to classify Arabic texts as human-written or AI-generated using an existing AraBERT model.

The project was developed as part of a university Cloud Computing course. It demonstrates cloud deployment, REST API integration, authentication, persistent data storage, and database backup.

## Live Demo

- **Web Application:** https://hala205205.github.io/arabic-ai-detector/
- **Backend API:** https://arabic-ai-detector-aa69a.containers.snapdeploy.app
- **API Documentation:** https://arabic-ai-detector-aa69a.containers.snapdeploy.app/docs
- **Health Check:** https://arabic-ai-detector-aa69a.containers.snapdeploy.app/health

Access to the application requires an authorized test account. Credentials are provided privately for academic evaluation.

## Main Features

- Arabic text classification.
- Human-written or AI-generated predictions.
- Model confidence scores.
- Secure user authentication.
- Persistent classification history.
- Reviewer notes.
- Record deletion.
- Responsive Arabic web interface.
- Scheduled database backup configuration.

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| AI Model | AraBERT |
| External Inference | Hugging Face Spaces, Gradio API |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Containerization | Docker |
| Backend Hosting | SnapDeploy |
| Frontend Hosting | GitHub Pages |
| Backup | GitHub Actions, Supabase CLI |
| Cost Estimation | AWS Pricing Calculator |

## System Architecture

The frontend communicates with the FastAPI backend through HTTPS.

The backend sends Arabic texts to an external Hugging Face inference API and stores classification results in Supabase.

The database backup workflow operates separately using GitHub Actions.

**Data Flow:**

User → GitHub Pages → FastAPI / SnapDeploy → Hugging Face API and Supabase

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check backend availability |
| POST | /login | Authenticate a user |
| POST | /checks | Analyze and store a text |
| GET | /checks | Retrieve classification history |
| PUT | /checks/{record_id}/note | Update reviewer notes |
| DELETE | /checks/{record_id} | Delete a classification record |

All record-management endpoints require authentication.

## Database

The PostgreSQL database contains a table named `checks` with the following fields:

- `id`
- `text`
- `prediction`
- `score`
- `notes`
- `created_at`

The database was populated with 50 Arabic sample texts, consisting of 25 human-written and 25 AI-generated examples.

## Experimental Results

The AraBERT model was evaluated locally using Google Colab.

| Metric | Result |
|---|---|
| Total Samples | 50 |
| Correct Predictions | 35 |
| Incorrect Predictions | 15 |
| Accuracy | 70% |
| Error Rate | 30% |
| AI Text Detection Accuracy | 100% |
| Human Text Detection Accuracy | 40% |
| Average Inference Time | 0.127 seconds |

These results apply only to the local experimental dataset and do not represent the overall accuracy or response time of the deployed service.

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/hala205205/arabic-ai-detector.git
cd arabic-ai-detector
```

### 2. Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a template.

```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
HF_SPACE_ID=nawaf11570/arabic-ai-text-detector
```

Valid Supabase credentials and an appropriately configured database are required.

### 4. Run the backend

```bash
uvicorn main:app --reload
```

Local API documentation:

http://127.0.0.1:8000/docs

### 5. Run the frontend

From the project root:

```bash
cd frontend
python -m http.server 5500
```

Open:

http://localhost:5500

The frontend is configured to communicate with the deployed backend. To test a local backend, update the API base URL in `script.js`.

## Cloud Deployment

The backend is packaged as a Docker container and deployed on SnapDeploy.

The frontend is hosted on GitHub Pages and automatically redeployed through GitHub Actions when changes are pushed to the main branch.

Supabase provides managed database storage and authentication.

## Security and Privacy

- HTTPS communication.
- Authenticated database operations.
- Supabase Row-Level Security.
- Environment variables for sensitive configuration.
- Public account registration disabled.
- Private storage of database backup artifacts.
- Non-identifying sample data used during evaluation.

Passwords and secret keys must not be committed to the repository.

## Automatic Database Backup

A separate private GitHub repository contains a backup workflow configured to export the application database using the Supabase CLI.

The workflow is scheduled to run daily at 03:00 UTC, with backup artifacts retained for 30 days.

Manual execution was successful. Scheduled execution and restoration remain unverified.

## Limitations

- The model processes up to 512 tokens based on local testing.
- Model predictions may contain classification errors.
- External inference service availability is not guaranteed.
- Free-tier hosting may introduce startup delays and resource limitations.
- Automated budget alerts could not be configured due to payment-method requirements.
- Database restoration and scheduled backup execution have not been verified.
- Public account registration is outside the current prototype scope.

## Future Work

- Improve classification accuracy and dataset diversity.
- Implement automated budget alerts.
- Verify scheduled backups and database recovery.
- Restrict CORS to the deployed frontend origin.
- Improve user management for future production deployment.
- Conduct larger-scale performance and reliability testing.

## Project Team

| Member | Responsibility |
|---|---|
| Hala | Backend Development and AI Integration |
| Nareman | Frontend Development |
| Salsabeel | Cloud Deployment and Infrastructure |

## Model Attribution

This project integrates an existing Arabic AI text detection model developed by nawaf11570.

- Model: https://huggingface.co/nawaf11570/arabic-ai-arabert
- Inference Space: https://huggingface.co/spaces/nawaf11570/arabic-ai-text-detector

The project focuses on cloud architecture, software integration, deployment, and data management rather than training a new AI model.

## Academic Purpose

This application was developed as an educational cloud computing prototype. Its predictions should not be treated as definitive evidence of text authorship.
