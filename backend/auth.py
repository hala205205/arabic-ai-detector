from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from database import get_supabase

security = HTTPBearer(auto_error=False)


def login_user(email, password):
    db = get_supabase()

    try:
        result = db.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        return {
            "access_token": result.session.access_token,
            "token_type": "bearer"
        }

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )


def authenticated_db(credentials=Depends(security)):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Login required"
        )

    db = get_supabase()
    token = credentials.credentials

    try:
        result = db.auth.get_user(token)

        if not result.user:
            raise ValueError("Invalid user")

        db.postgrest.auth(token)

        return db

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )