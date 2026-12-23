"""The real backend, except that it trusts tokens from the Firebase Auth emulator.

The emulator does not sign its tokens, so the backend rightly refuses them. The
exception lives here, in the tests, so that no setting of the deployed backend
can ever switch the signature check off.
"""
from __future__ import annotations

import jwt

import middleware.auth
from config import settings
from utils.firebase_auth import FirebaseIdentity, InvalidFirebaseToken

if not settings.firebase_project_id.startswith("demo-"):
    raise RuntimeError("Only for tests: FIREBASE_PROJECT_ID must start with 'demo-'")


async def read_emulator_token(token: str) -> FirebaseIdentity:
    try:
        claims = jwt.decode(
            token,
            algorithms=["none"],
            audience=settings.firebase_project_id,
            options={"verify_signature": False, "verify_aud": True, "verify_exp": True},
        )
    except jwt.PyJWTError as exc:
        raise InvalidFirebaseToken("not an emulator token") from exc
    return FirebaseIdentity(
        uid=claims["sub"],
        email=claims.get("email"),
        email_verified=claims.get("email_verified", False),
        sign_in_provider=claims["firebase"]["sign_in_provider"],
    )


middleware.auth.verify_id_token = read_emulator_token

from main import app  # noqa: E402, F401
