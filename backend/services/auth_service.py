import datetime
from typing import Optional, Tuple

import jwt

# Temporary local credentials for early API testing.
SECRET_KEY = "super-secret-key"
VALID_USERNAME = "TENEXROCKS"
VALID_PASSWORD = "10XROCKS"


def authenticate_user(username: Optional[str], password: Optional[str]) -> Optional[str]:
    """Validate user credentials and return a JWT when authentication succeeds."""
    if username != VALID_USERNAME or password != VALID_PASSWORD:
        return None

    return jwt.encode(
        {
            "sub": username,
            "exp": datetime.datetime.now(datetime.timezone.utc)
            + datetime.timedelta(hours=1),
        },
        SECRET_KEY,
        algorithm="HS256",
    )


def validate_authorization_header(auth_header: Optional[str]) -> Tuple[bool, str]:
    """Validate a Bearer JWT authorization header."""
    if not auth_header:
        return False, "Missing authorization token"

    scheme, _, token = auth_header.partition(" ")
    if scheme.lower() != "bearer" or not token:
        return False, "Authorization header must be in the format: Bearer <token>"

    try:
        jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return False, "Authorization token has expired"
    except jwt.InvalidTokenError:
        return False, "Invalid authorization token"

    return True, ""
