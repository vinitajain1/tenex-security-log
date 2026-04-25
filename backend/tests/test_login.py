from app import create_app


def test_login_info_get_ok():
    app = create_app()
    app.config.update(TESTING=True)

    response = app.test_client().get("/login")

    assert response.status_code == 405


def test_login_post_returns_token():
    app = create_app()
    app.config.update(TESTING=True)

    response = app.test_client().post(
        "/login",
        json={
            "username": "TENEXROCKS",
            "password": "10xrocks",
        },
    )

    assert response.status_code == 200
    assert "token" in response.get_json()


def test_login_post_rejects_bad_credentials():
    app = create_app()
    app.config.update(TESTING=True)

    response = app.test_client().post(
        "/login",
        json={
            "username": "TENEXROCKS",
            "password": "wrong",
        },
    )

    assert response.status_code == 401
