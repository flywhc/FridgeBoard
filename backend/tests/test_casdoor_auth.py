"""验证 Casdoor PKCE、历史账号归属与拒绝路径。"""

from pathlib import Path
from sqlite3 import connect
from urllib.parse import parse_qs, urlsplit

import httpx
import pytest
from fastapi.testclient import TestClient
from fridgeboard.casdoor import Casdoor
from fridgeboard.main import create_app
from fridgeboard.persistence.database import create_database_schema

ISSUER = "https://auth.myfridge.cn"
ORIGIN = "https://f.myfridge.cn"


@pytest.mark.parametrize(
    ("subject", "verified", "expected_owner"),
    [("original-casdoor-id", True, "legacy-owner"),
     ("second-account-same-email", True, None),
     ("original-casdoor-id", False, None)],
)
def test_casdoor_login_preserves_verified_legacy_identity(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path, caplog: pytest.LogCaptureFixture,
    subject: str, verified: bool, expected_owner: str | None,
) -> None:
    """同邮箱的不同 Casdoor subject 不继承旧数据。"""
    monkeypatch.setenv("FRIDGEBOARD_CASDOOR_ISSUER", ISSUER)
    monkeypatch.setenv("FRIDGEBOARD_CASDOOR_CLIENT_ID", "fridgeboard")
    monkeypatch.setenv("FRIDGEBOARD_CASDOOR_CLIENT_SECRET", "private-test-secret")
    monkeypatch.setenv(
        "FRIDGEBOARD_CASDOOR_LEGACY_OWNERS", '{"original-casdoor-id":"legacy-owner"}',
    )
    db = f"sqlite:///{tmp_path / 'auth.db'}"
    create_database_schema(db)
    app = create_app(database_url=db, public_base_url=ORIGIN)
    async_client = httpx.AsyncClient
    calls = []

    def provider(request: httpx.Request) -> httpx.Response:
        calls.append(request.url.path)
        if request.url.path.endswith("access_token"):
            fields = parse_qs(request.content.decode())
            assert fields["code"] == ["callback-code"]
            assert fields["redirect_uri"] == [f"{ORIGIN}/api/auth/callback"]
            assert Casdoor(ISSUER, "fridgeboard", "", {}).authorization_query(
                fields["code_verifier"][0],
            )["code_challenge"] == query["code_challenge"][0]
            return httpx.Response(200, json={"access_token": "private-test-token"})
        assert request.headers["Authorization"] == "Bearer private-test-token"
        return httpx.Response(200, json={
            "iss": ISSUER, "aud": "fridgeboard", "sub": subject, "email": "owner@example.com",
            "email_verified": verified,
        })

    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kwargs: async_client(
            transport=httpx.MockTransport(provider), **kwargs,
        ),
    )
    with TestClient(app, base_url=ORIGIN) as client:
        start = client.get("/api/auth/login", follow_redirects=False)
        query = parse_qs(urlsplit(start.headers["location"]).query)
        assert start.headers["location"].startswith(f"{ISSUER}/login/oauth/authorize?")
        assert query["code_challenge_method"] == ["S256"]

        callback = "/api/auth/callback"
        response = client.get(callback, params={"code": "callback-code", "state": "wrong"})
        assert response.status_code == 400
        assert not calls
        response = client.get(
            callback, params={"code": "callback-code", "state": query["state"][0]},
            follow_redirects=False,
        )
        if not verified:
            assert response.status_code == 502
            assert "fb_owner_session" not in client.cookies
            assert "parse_stage=userinfo_json" in caplog.text
            assert any(record.exc_info for record in caplog.records)
            assert "private-test-secret" not in caplog.text
            assert "private-test-token" not in caplog.text
            return
        assert response.status_code == 303
        assert client.get("/api/auth/status").json()["authenticated"] is True
        with connect(tmp_path / "auth.db") as connection:
            owner_id, = connection.execute("SELECT owner_user_id FROM owner_sessions").fetchone()
        if expected_owner:
            assert owner_id == expected_owner
        else:
            assert owner_id.startswith("casdoor:")


@pytest.mark.parametrize("mapping", ['{"a":"old","b":"old"}', '{"a":"old","a":"other"}', '[]'])
def test_casdoor_rejects_ambiguous_legacy_mappings(mapping: str) -> None:
    """重复的主体或所有者绑定须在启动时被拒绝。"""
    with pytest.raises(ValueError, match="一对一"):
        Casdoor.from_config(ISSUER, "fridgeboard", "secret", mapping)
