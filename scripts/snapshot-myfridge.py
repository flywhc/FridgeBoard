"""为阿里云验收导出或核对 SQLite 一致性副本和持久图标。"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import sys
import tarfile
import tempfile
from contextlib import closing
from pathlib import Path

DB_NAME = "fridgeboard.db"
ASSET_DIR = "fridgeboard-icons"
MANIFEST = "manifest.json"


def inventory(database: Path, assets: Path) -> dict[str, object]:
    """核对数据库完整性、业务表数量及所有者覆盖，并计算数据文件摘要。"""
    with closing(sqlite3.connect(f"{database.as_uri()}?mode=ro", uri=True)) as db:
        if db.execute("PRAGMA integrity_check").fetchone() != ("ok",):
            raise ValueError("SQLite 完整性检查失败")
        if db.execute("PRAGMA foreign_key_check").fetchone() is not None:
            raise ValueError("SQLite 存在外键违规")
        tables = db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
        )
        counts: dict[str, int] = {}
        owners: set[str] = set()
        for (name,) in tables:
            quoted = '"' + name.replace('"', '""') + '"'
            counts[name] = db.execute(f"SELECT count(*) FROM {quoted}").fetchone()[0]
            if any(col[1] == "owner_user_id" for col in db.execute(f"PRAGMA table_info({quoted})")):
                rows = db.execute(
                    f"SELECT DISTINCT owner_user_id FROM {quoted} WHERE owner_user_id IS NOT NULL",
                )
                owners.update(row[0] for row in rows)
    checksums: dict[str, str] = {}
    for file in (database, *sorted(path for path in assets.rglob("*") if path.is_file())):
        if file.is_symlink():
            raise ValueError("数据库或持久图标含符号链接")
        with file.open("rb") as input_file:
            name = file.name if file == database else f"{ASSET_DIR}/{file.relative_to(assets)}"
            checksums[name] = hashlib.file_digest(input_file, "sha256").hexdigest()
    return {"rows": counts, "owners": len(owners), "sha256": checksums}


def dump(source: Path) -> None:
    """把一致性 SQLite 备份及图标打包到 stdout，调用方负责私密存储。"""
    with tempfile.TemporaryDirectory(prefix="fridgeboard-rehearsal-") as working:
        directory = Path(working)
        backup = directory / DB_NAME
        live_uri = f"{(source / DB_NAME).as_uri()}?mode=ro"
        with closing(sqlite3.connect(live_uri, uri=True, timeout=5)) as old_db, closing(
            sqlite3.connect(backup),
        ) as new_db:
            old_db.backup(new_db, pages=128, sleep=0.1)
            new_db.execute("PRAGMA journal_mode=DELETE")
        assets = source / ASSET_DIR
        manifest = directory / MANIFEST
        manifest.write_text(json.dumps(inventory(backup, assets), sort_keys=True))
        with tarfile.open(mode="w|gz", fileobj=sys.stdout.buffer) as archive:
            archive.add(backup, arcname=DB_NAME)
            archive.add(assets, arcname=ASSET_DIR)
            archive.add(manifest, arcname=MANIFEST)


def verify(directory: Path) -> None:
    """比较恢复目录的每个文件和每张表，仅输出验收统计。"""
    expected = json.loads((directory / MANIFEST).read_text())
    observed = inventory(directory / DB_NAME, directory / ASSET_DIR)
    if expected != observed:
        raise ValueError("备份与恢复目录的表统计或文件摘要不一致")
    print(json.dumps({
        "integrity": "ok", "foreign_key_violations": 0,
        "table_count": len(expected["rows"]), "owner_count": expected["owners"],
        "asset_files": len(expected["sha256"]) - 1,
    }))


if __name__ == "__main__":
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=("dump", "verify"))
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    if args.operation == "dump":
        dump(args.directory.resolve())
    else:
        verify(args.directory.resolve())
