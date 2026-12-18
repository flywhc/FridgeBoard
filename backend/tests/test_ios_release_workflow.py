"""执行真实 GitHub 发布 shell，验证 Ad Hoc 元数据及摘要门禁。"""

import hashlib
import json
import os
import plistlib
import subprocess
import sys
from pathlib import Path
from shutil import which
from zipfile import ZipFile

import pytest

ROOT = Path(__file__).resolve().parents[2]


@pytest.mark.skipif(sys.platform != "darwin", reason="IPA 校验需要 macOS plutil")
@pytest.mark.parametrize(
    "extension_point",
    [None, "com.apple.share-services"],
    ids=["missing-widget", "wrong-extension-point"],
)
def test_ipa_requires_widgetkit_extension(tmp_path: Path, extension_point: str | None) -> None:
    """即使主 App 的版本正确，也要阻止缺失或错误扩展的 IPA。"""
    package = "fyi.flycn.fridgeboard.ios"
    app_info = {
        "CFBundleIdentifier": package,
        "CFBundleShortVersionString": "0.2.17",
        "CFBundleVersion": "19",
    }
    ipa = tmp_path / "App.ipa"
    with ZipFile(ipa, "w") as archive:
        archive.writestr("Payload/App.app/Info.plist", plistlib.dumps(app_info))
        if extension_point:
            widget_info = {
                **app_info,
                "CFBundleIdentifier": f"{package}.RecipeWidget",
                "NSExtension": {"NSExtensionPointIdentifier": extension_point},
            }
            archive.writestr(
                "Payload/App.app/PlugIns/RecipeWidget.appex/Info.plist",
                plistlib.dumps(widget_info),
            )
    result = subprocess.run(
        [
            "node", str(ROOT / "scripts/verify-mobile-artifact.mjs"), "--platform", "ios",
            "--path", str(ipa), "--package", package, "--version", "0.2.17",
            "--build-number", "19", "--ios-export-method", "ad-hoc",
        ],
        capture_output=True, text=True, timeout=10,
    )
    assert result.returncode == 1
    assert ("不是 WidgetKit" if extension_point else "RecipeWidget.appex") in result.stderr


@pytest.mark.parametrize("build,status,expected", [(17, 0, 0), (14, 0, 1), (17, 22, 22)])
def test_workflow_requires_matching_public_flycn_install(
    tmp_path: Path, build: int, status: int, expected: int,
) -> None:
    """只有 Flycn 元数据及版本专用页面都可用，门禁才通过。"""
    if not which("jq"):
        pytest.skip("发布脚本校验需要 jq")
    workflow = (ROOT / ".github/workflows/ios-release.yml").read_text()
    step = workflow.split("      - name: Verify public Flycn Ad Hoc release\n", 1)[1]
    step = step.split("      - name: Publish IPA to GitHub Release", 1)[0]
    shell = "\n".join(line[10:] for line in step.split("        run: |\n", 1)[1].splitlines())
    artifact_dir = tmp_path / "output/mobile-release"
    artifact_dir.mkdir(parents=True)
    artifact = artifact_dir / "FridgeBoard-0.2.16-ios.ipa"
    artifact.write_bytes(b"signed IPA fixture")
    digest = hashlib.sha256(artifact.read_bytes()).hexdigest()
    fake_curl = tmp_path / "curl"
    fake_curl.write_text(
        "#!/usr/bin/env bash\n"
        "case \"$*\" in\n"
        "  *ios/installable*) printf '%s\\n' \"$ARTIFACT_METADATA\" ;;\n"
        "  *\"$EXPECTED_INSTALL_PATH\"*) exit \"$INSTALL_STATUS\" ;;\n"
        "  *) exit 2 ;;\n"
        "esac\n",
    )
    fake_curl.chmod(0o700)
    result = subprocess.run(
        ["bash", "-c", shell], cwd=tmp_path, capture_output=True, text=True, timeout=10,
        env={
            **os.environ, "PATH": f"{tmp_path}:{os.environ['PATH']}",
            "APP_VERSION": "0.2.16", "IOS_BUILD_NUMBER": "17",
            "ARTIFACT_METADATA": json.dumps({
                "version": "0.2.16", "build_number": build, "sha256": digest,
                "file_size": artifact.stat().st_size,
            }),
            "EXPECTED_INSTALL_PATH": f"/apps/fridgeboard/install/0.2.16/17/{digest}",
            "INSTALL_STATUS": str(status),
        },
    )
    assert result.returncode == expected, result.stderr


@pytest.mark.parametrize("method", ["ad-hoc", "development", "enterprise"])
@pytest.mark.parametrize("bad_digest", [False, True])
def test_workflow_publishes_adhoc_label_and_checks_digest(
    tmp_path: Path, method: str, bad_digest: bool,
) -> None:
    """只有 Ad Hoc 使用更新标签，所有方式均须通过摘要门禁。"""
    workflow = (ROOT / ".github/workflows/ios-release.yml").read_text()
    step = workflow.split("      - name: Publish IPA to GitHub Release\n", 1)[1]
    shell = "\n".join(line[10:] for line in step.split("        run: |\n", 1)[1].splitlines())
    artifact_dir = tmp_path / "output/mobile-release"
    artifact_dir.mkdir(parents=True)
    artifact = artifact_dir / "FridgeBoard-0.2.11-ios.ipa"
    artifact.write_bytes(b"signed IPA fixture")
    digest = hashlib.sha256(artifact.read_bytes()).hexdigest()
    arguments_file = tmp_path / "arguments.json"
    fake_gh = tmp_path / "gh"
    fake_gh.write_text(
        "#!/usr/bin/env python3\n"
        "import json, os, sys\n"
        "from pathlib import Path\n"
        "if sys.argv[1:3] == ['release', 'upload']:\n"
        "    Path(os.environ['ARGUMENTS_FILE']).write_text(json.dumps(sys.argv[3:]))\n"
        "if sys.argv[1] == 'api':\n"
        "    print(os.environ['ASSET_DIGEST'])\n"
    )
    fake_gh.chmod(0o700)
    result = subprocess.run(
        ["bash", "-c", shell], cwd=tmp_path, capture_output=True, text=True, timeout=10,
        env={
            **os.environ, "PATH": f"{tmp_path}:{os.environ['PATH']}",
            "APP_VERSION": "0.2.11", "GITHUB_SHA": "commit", "GH_REPO": "flywhc/FridgeBoard",
            "IOS_EXPORT_METHOD": method, "IOS_BUILD_NUMBER": "4", "IOS_RELEASE": "261104173345",
            "ARGUMENTS_FILE": str(arguments_file),
            "ASSET_DIGEST": "sha256:invalid" if bad_digest else f"sha256:{digest}",
        },
    )
    assert (result.returncode != 0) is bad_digest, result.stderr
    arguments = json.loads(arguments_file.read_text())
    expected_label = (
        "AdHoc build=4 release=261104173345" if method == "ad-hoc" else f"iOS {method}"
    )
    assert arguments == [
        "v0.2.11",
        f"output/mobile-release/FridgeBoard-0.2.11-ios.ipa#{expected_label}",
        "--clobber",
    ]
