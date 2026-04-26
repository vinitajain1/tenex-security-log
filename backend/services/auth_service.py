import datetime
from typing import Optional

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
