"""从已完成双渠道发布的 Ad Hoc IPA 标签读取 iOS 更新信息。"""

from __future__ import annotations

import asyncio
import logging
import re
from collections.abc import Callable
from time import monotonic

import httpx
from pydantic import BaseModel, ConfigDict, Field

logger = logging.getLogger(__name__)
GITHUB_IOS_RELEASES_URL = "https://api.github.com/repos/flywhc/FridgeBoard/releases?per_page=100"
IOS_INSTALL_URL = "https://app.flycn.fyi/apps/fridgeboard"
FLYCN_IOS_INSTALLABLE_URL = "https://app.flycn.fyi/api/apps/fridgeboard/ios/installable"
PORTAL_URLS = {"https://app.flycn.fyi", "https://app.myfridge.cn"}
_LABEL = re.compile(r"^AdHoc build=([1-9][0-9]*) release=([0-9]{12})$")
_VERSION = re.compile(r"^v((?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*))$")


class IosArtifactIdentity(BaseModel):
    """两处发布渠道用于确认同一个签名 IPA 的字段。"""

    model_config = ConfigDict(strict=True, hide_input_in_errors=True)

    version: str = Field(pattern=r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$", max_length=40)
    build_number: int = Field(gt=0, le=2100000000)
    file_size: int = Field(gt=0)
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")


class IosReleaseMetadata(IosArtifactIdentity):
    """可供 iOS 展示的公开发布信息，不包含门户安装令牌。"""

    release: str
    release_notes: str
    artifact_filename: str
    install_url: str

    model_config = {"json_schema_extra": {"example": {
        "version": "0.2.11", "build_number": 4, "release": "261104173345",
        "release_notes": "修复更新检查。", "artifact_filename": "FridgeBoard-0.2.11-ios.ipa",
        "file_size": 10000, "sha256": "a" * 64,
        "install_url": f"{IOS_INSTALL_URL}/install/0.2.11/4/{'a' * 64}",
    }}}


class IosUpdateServiceError(Exception):
    """表示公开 iOS 更新信息暂不可用。"""


class IosUpdateService:
    """每次核对 Flycn 实际可安装的 IPA，短时缓存 GitHub 登记信息。"""

    def __init__(
        self,
        client_factory: Callable[..., httpx.AsyncClient] = httpx.AsyncClient,
        clock: Callable[[], float] = monotonic,
        portal_url: str = "https://app.flycn.fyi",
    ) -> None:
        if portal_url not in PORTAL_URLS:
            raise ValueError("iOS 安装门户须使用已登记的 HTTPS 地址")
        self._portal_url = portal_url
        self._client_factory = client_factory
        self._clock = clock
        self._cached: tuple[IosReleaseMetadata, ...] = ()
        self._expires = 0.0
        self._lock = asyncio.Lock()

    async def latest_release(self) -> IosReleaseMetadata | None:
        """返回 Flycn 当前可安装且已在 GitHub 登记的同一个 IPA。

        任一发布渠道缺少匹配产物时返回 None；上游故障抛出可重试错误。
        """
        portal = await self._fetch(
            "myfridge" if self._portal_url == "https://app.myfridge.cn" else "flycn",
            f"{self._portal_url}/api/apps/fridgeboard/ios/installable",
            IosArtifactIdentity.model_validate, allow_empty=True,
        )
        if portal is None:
            return None
        async with self._lock:
            if self._clock() >= self._expires:
                self._cached = await self._fetch(
                    "github", GITHUB_IOS_RELEASES_URL, parse_ios_releases,
                ) or ()
                self._expires = self._clock() + 300
            identity = portal.model_dump()
            fields = set(identity)
            for release in self._cached:
                if release.model_dump(include=fields) == identity:
                    return release.model_copy(update={
                        "install_url": release.install_url.replace(
                            IOS_INSTALL_URL, f"{self._portal_url}/apps/fridgeboard", 1,
                        ),
                    })
        return None

    async def _fetch[T](
        self, service: str, endpoint: str, parse: Callable[[object], T],
        *, allow_empty: bool = False,
    ) -> T | None:
        started = self._clock()
        response: httpx.Response | None = None
        stage = "request"
        try:
            async with self._client_factory(timeout=httpx.Timeout(10, connect=5)) as client:
                response = await client.get(
                    endpoint,
                    headers={"Accept": "application/json"},
                )
            response.raise_for_status()
            if allow_empty and response.status_code == 204:
                return None
            stage = "json"
            payload = response.json()
            stage = "metadata"
            return parse(payload)
        except (httpx.HTTPError, ValueError, TypeError, asyncio.CancelledError) as error:
            logger.exception(
                "ios_update_failed method=GET path=/api/mobile/ios/releases/latest "
                "operation=check_ios_update service=%s endpoint=%s status=%s "
                "content_type=%s content_length=%s response_summary=%s "
                "elapsed_ms=%.0f parse_stage=%s exception=%s",
                service,
                endpoint,
                response.status_code if response is not None else None,
                response.headers.get("content-type") if response is not None else None,
                len(response.content) if response is not None else None,
                (
                    "array" if response.text.lstrip().startswith("[") else "non_array"
                ) if response is not None else "no_response",
                (self._clock() - started) * 1000,
                stage,
                type(error).__name__,
            )
            if isinstance(error, asyncio.CancelledError):
                raise
            raise IosUpdateServiceError("iOS 更新服务暂时不可用，请稍后重试。") from error


def parse_ios_releases(payload: object) -> tuple[IosReleaseMetadata, ...]:
    """只接受带 AdHoc 发布标签、有效摘要及规范 GitHub 地址的 IPA。"""
    if not isinstance(payload, list):
        raise ValueError("GitHub Release 列表格式无效")
    candidates: list[IosReleaseMetadata] = []
    for item in payload:
        if not isinstance(item, dict) or item.get("draft") or item.get("prerelease"):
            continue
        tag = item.get("tag_name")
        version_match = _VERSION.fullmatch(tag) if isinstance(tag, str) else None
        if not version_match or not isinstance(item.get("assets"), list):
            continue
        version = version_match[1]
        for asset in item["assets"]:
            candidate = _parse_asset(asset, tag, version, item.get("body"))
            if candidate:
                candidates.append(candidate)
    return tuple(candidates)


def _parse_asset(asset: object, tag: str, version: str, notes: object) -> IosReleaseMetadata | None:
    if not isinstance(asset, dict):
        return None
    label = asset.get("label")
    match = _LABEL.fullmatch(label) if isinstance(label, str) else None
    if not match or int(match[1]) > 2100000000:
        return None
    filename = f"FridgeBoard-{version}-ios.ipa"
    expected_url = f"https://github.com/flywhc/FridgeBoard/releases/download/{tag}/{filename}"
    digest, size = asset.get("digest"), asset.get("size")
    if (
        asset.get("name") != filename
        or asset.get("browser_download_url") != expected_url
        or not isinstance(digest, str)
        or not re.fullmatch(r"sha256:[0-9a-f]{64}", digest, re.I)
        or type(size) is not int
        or size <= 0
    ):
        raise ValueError("Ad Hoc IPA 元数据不完整或下载地址无效")
    sha256 = digest[7:].lower()
    return IosReleaseMetadata(
        version=version,
        build_number=int(match[1]),
        release=match[2],
        release_notes=notes if isinstance(notes, str) else "",
        artifact_filename=filename,
        file_size=size,
        sha256=sha256,
        install_url=f"{IOS_INSTALL_URL}/install/{version}/{match[1]}/{sha256}",
    )
