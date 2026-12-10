#!/usr/bin/env python3
"""Build the concise Chinese DolphinScheduler user guide."""

from __future__ import annotations

import re
import shutil
from pathlib import Path


DOCS_DIR = Path(__file__).resolve().parent
REPO_DIR = DOCS_DIR.parent
GUIDE_DIR = DOCS_DIR / "docs" / "zh" / "guide"
OUTPUT_FILE = DOCS_DIR / "Apache_DolphinScheduler_3.4.2_中文完整使用手册.md"
IMAGE_OUTPUT_DIR = DOCS_DIR / "Img_new"

# Only everyday UI features: projects, workflows, tasks, parameters and alerts.
CHAPTERS = [
    "project/project-list.md",
    "project/workflow-definition.md",
    "project/workflow-instance.md",
    "project/task-instance.md",
    "task/appendix.md",
    "task/shell.md",
    "task/sql.md",
    "task/python.md",
    "task/stored-procedure.md",
    "task/http.md",
    "task/spark.md",
    "task/flink.md",
    "task/map-reduce.md",
    "task/datax.md",
    "task/sub-workflow.md",
    "task/dependent.md",
    "task/conditions.md",
    "task/switch.md",
    "parameter/built-in.md",
    "parameter/global.md",
    "parameter/local.md",
    "parameter/project-parameter.md",
    "parameter/context.md",
    "parameter/priority.md",
    "parameter/startup-parameter.md",
    "alert/alert_plugin_user_guide.md",
    "alert/email.md",
]


def title_of(path: Path) -> str:
    for line in path.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^#{1,2}\s+(.+?)\s*$", line)
        if match:
            return match.group(1)
    return path.stem.replace("-", " ").title()


def rewrite_images(text: str, source: Path) -> str:
    source_image_root = (DOCS_DIR / "img").resolve()

    def new_target(target: str) -> str:
        if target.startswith(("http://", "https://", "data:")):
            return target
        image = (source.parent / target.split("#", 1)[0]).resolve()
        if image.is_file() and image.is_relative_to(source_image_root):
            return (Path("Img_new") / image.relative_to(source_image_root)).as_posix()
        return target

    markdown_image = re.compile(r"(!\[[^\]]*\]\()([^\s)]+)([^)]*\))")
    text = markdown_image.sub(
        lambda match: match.group(1) + new_target(match.group(2)) + match.group(3),
        text,
    )
    html_image = re.compile(r"(<img\b[^>]*\bsrc=[\"'])([^\"']+)([\"'][^>]*>)", re.IGNORECASE)
    return html_image.sub(
        lambda match: match.group(1) + new_target(match.group(2)) + match.group(3),
        text,
    )


def collect_images(files: list[Path]) -> int:
    image_pattern = re.compile(r"!\[[^\]]*\]\(([^\s)]+)")
    html_image_pattern = re.compile(r"<img\b[^>]*\bsrc=[\"']([^\"']+)", re.IGNORECASE)
    source_image_root = (DOCS_DIR / "img").resolve()
    images: set[Path] = set()
    for source in files:
        text = source.read_text(encoding="utf-8")
        targets = image_pattern.findall(text) + html_image_pattern.findall(text)
        for target in targets:
            if target.startswith(("http://", "https://", "data:")):
                continue
            image = (source.parent / target.split("#", 1)[0]).resolve()
            if image.is_file() and image.is_relative_to(source_image_root):
                images.add(image)

    if IMAGE_OUTPUT_DIR.exists():
        shutil.rmtree(IMAGE_OUTPUT_DIR)
    for image in sorted(images):
        destination = IMAGE_OUTPUT_DIR / image.relative_to(source_image_root)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(image, destination)
    return len(images)


def rewrite_target(target: str, source: Path, anchors: dict[Path, str]) -> str:
    if not target or target.startswith(("#", "http://", "https://", "mailto:", "data:")):
        return target
    raw_path, separator, fragment = target.partition("#")
    resolved = (source.parent / raw_path).resolve()
    if resolved in anchors:
        return f"#{anchors[resolved]}"
    if resolved.exists():
        relative = resolved.relative_to(REPO_DIR)
        suffix = f"#{fragment}" if separator else ""
        return f"../{relative.as_posix()}{suffix}"
    return target


def rewrite_links(text: str, source: Path, anchors: dict[Path, str]) -> str:
    pattern = re.compile(r"(\[[^\]]*\]\()([^\s)]+)([^)]*\))")
    return pattern.sub(
        lambda match: match.group(1)
        + rewrite_target(match.group(2), source, anchors)
        + match.group(3),
        text,
    )


def shift_headings_and_close_fences(text: str) -> str:
    output: list[str] = []
    fence_character: str | None = None
    fence_length = 0
    for line in text.splitlines():
        fence = re.match(r"^\s*(`{3,}|~{3,})", line)
        was_fenced = fence_character is not None
        if fence:
            marker = fence.group(1)
            if fence_character is None:
                fence_character, fence_length = marker[0], len(marker)
            elif marker[0] == fence_character and len(marker) >= fence_length:
                fence_character, fence_length = None, 0
        if not was_fenced and not fence and re.match(r"^#{1,5}\s", line):
            line = "#" + line
        output.append(line)
    if fence_character is not None:
        output.extend(["", fence_character * fence_length])
    return "\n".join(output).strip()


def main() -> None:
    files = [(GUIDE_DIR / chapter).resolve() for chapter in CHAPTERS]
    missing = [path for path in files if not path.is_file()]
    if missing:
        raise FileNotFoundError(f"Missing guide files: {missing}")

    image_count = collect_images(files)

    anchors = {path: f"chapter-{index:02d}" for index, path in enumerate(files, 1)}
    titles = {path: title_of(path) for path in files}
    lines = [
        "# Apache DolphinScheduler 3.4.2 用户基本功能手册",
        "",
        "> 本手册面向日常使用者，仅介绍项目、工作流、任务、参数和告警的基本功能。",
        "> 安装部署、升级扩缩容、API、系统运维、安全、集成和贡献指南等内容不在本手册范围内。",
        "",
        "## 目录",
        "",
    ]
    for index, path in enumerate(files, 1):
        lines.append(f"{index}. [{titles[path]}](#{anchors[path]})")

    for index, path in enumerate(files, 1):
        content = path.read_text(encoding="utf-8")
        content = re.sub(r"\A\ufeff?#{1,2}\s+.*?\n+", "", content, count=1)
        content = rewrite_images(content, path)
        content = rewrite_links(content, path, anchors)
        content = shift_headings_and_close_fences(content)
        lines.extend([
            "",
            "---",
            "",
            f'<a id="{anchors[path]}"></a>',
            "",
            f"## 第 {index} 章：{titles[path]}",
            "",
            content,
        ])

    OUTPUT_FILE.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
    print(
        f"Generated {OUTPUT_FILE} from {len(files)} selected documents; "
        f"collected {image_count} images in {IMAGE_OUTPUT_DIR}"
    )


if __name__ == "__main__":
    main()
