"""通过 Casdoor 授权码和 UserInfo 解析 FridgeBoard 所有者。"""

from __future__ import annotations

import asyncio
import base64
import json
import logging
import time
from dataclasses import dataclass
from hashlib import sha256
from urllib.parse import urlsplit

import httpx

logger = logging.getLogger(__name__)
OWNER_PREFIX = "casdoor:"


class CasdoorError(Exception):
    """Casdoor 授权码兑换或身份读取失败。"""


@dataclass(frozen=True)
class Casdoor:
    """持有单个受信任的 Casdoor 应用及人工核验的历史账号映射。"""

    issuer: str
    client_id: str
    client_secret: str
    legacy_owners: dict[str, str]

    @classmethod
    def from_config(
        cls, issuer: str, client_id: str, secret: str, owner_map: str,
    ) -> Casdoor | None:
        """校验 HTTPS issuer 和一对一的历史账号绑定。"""
        if not any((issuer, client_id, secret)):
            if owner_map:
                raise ValueError("配置历史账号映射前须配置 Casdoor 应用")
            return None
        parsed = urlsplit(issuer)
        if (
            parsed.scheme != "https" or not parsed.hostname or parsed.username is not None
            or parsed.path not in ("", "/") or parsed.query or parsed.fragment
            or not client_id or not secret
        ):
            raise ValueError("Casdoor 需要 HTTPS issuer、client ID 和 client secret")
        try:
            pairs = json.loads(owner_map or "{}", object_pairs_hook=list)
            if not isinstance(pairs, list) or not (owner_map or "{}").lstrip().startswith("{"):
                raise ValueError
            legacy: dict[str, str] = {}
            for subject, owner in pairs:
                if (
                    not isinstance(subject, str) or not subject.strip() or subject in legacy
                    or not isinstance(owner, str) or not owner.strip()
                    or owner.startswith(OWNER_PREFIX)
                    or owner in legacy.values()
                ):
                    raise ValueError
                legacy[subject] = owner
        except (TypeError, ValueError):
            raise ValueError("Casdoor 历史账号映射必须是一对一的 JSON 对象") from None
        return cls(issuer.rstrip("/"), client_id, secret, legacy)

    @property
    def authorize_url(self) -> str:
        """返回该应用的 Casdoor 授权端点。"""
        return f"{self.issuer}/login/oauth/authorize"

    def authorization_query(self, verifier: str) -> dict[str, str]:
        """构造带 S256 PKCE 的授权码请求参数。"""
        challenge = base64.urlsafe_b64encode(sha256(verifier.encode()).digest()).decode()
        return {
            "client_id": self.client_id,
            "response_type": "code",
            "scope": "openid email profile",
            "code_challenge": challenge.rstrip("="),
            "code_challenge_method": "S256",
        }

    async def exchange(self, code: str, callback: str, verifier: str) -> tuple[str, str]:
        """兑换授权码并从同一 HTTPS issuer 的 UserInfo 取得本地账号。"""
        started = time.monotonic()
        stage = "token"
        response: httpx.Response | None = None
        endpoint = f"{self.issuer}/api/login/oauth/access_token"
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(8, connect=3)) as client:
                response = await client.post(
                    endpoint,
                    data={
                        "grant_type": "authorization_code", "code": code,
                        "redirect_uri": callback, "code_verifier": verifier,
                        "client_id": self.client_id, "client_secret": self.client_secret,
                    },
                )
                response.raise_for_status()
                stage = "token_json"
                token_body = response.json()
                token = token_body.get("access_token") if isinstance(token_body, dict) else None
                if not isinstance(token, str) or not token or not token.isascii() or any(
                    char.isspace() for char in token
                ):
                    raise ValueError("Casdoor 返回无效的 access token")
                stage = "userinfo"
                endpoint = f"{self.issuer}/api/userinfo"
                response = None
                response = await client.get(endpoint, headers={"Authorization": f"Bearer {token}"})
                response.raise_for_status()
                stage = "userinfo_json"
                claims = response.json()
                if not isinstance(claims, dict):
                    raise ValueError("Casdoor UserInfo 格式无效")
                subject, email = claims.get("sub"), claims.get("email")
                if (
                    not isinstance(subject, str) or not subject.strip() or len(subject) > 255
                    or not isinstance(email, str) or "@" not in email or len(email) > 255
                    or claims.get("email_verified") is not True
                    or claims.get("isForbidden") is True
                    or claims.get("iss") != self.issuer or claims.get("aud") != self.client_id
                ):
                    raise ValueError("Casdoor 未返回可登录身份")
        except (httpx.HTTPError, ValueError, asyncio.CancelledError) as error:
            logger.exception(
                "casdoor_login_failed method=GET path=/api/auth/callback operation=login "
                "service=casdoor endpoint=%s status=%s content_type=%s content_length=%s "
                "elapsed_ms=%.1f parse_stage=%s exception=%s",
                endpoint, response.status_code if response is not None else None,
                response.headers.get("content-type") if response is not None else None,
                len(response.content) if response is not None else None,
                (time.monotonic() - started) * 1000, stage, type(error).__name__,
            )
            if isinstance(error, asyncio.CancelledError):
                raise
            raise CasdoorError("Casdoor 暂时无法验证身份") from error
        owner_id = self.legacy_owners.get(subject)
        if owner_id is None:
            owner_id = OWNER_PREFIX + sha256(f"{self.issuer}\0{subject}".encode()).hexdigest()
        return owner_id, email.strip()
