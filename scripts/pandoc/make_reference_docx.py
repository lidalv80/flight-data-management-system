from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.shared import Pt


def ensure_paragraph_style(doc: Document, name: str) -> None:
    """
    Ensure a paragraph style exists. If missing, clone from Normal.
    """
    styles = doc.styles
    try:
        styles[name]
        return
    except KeyError:
        pass

    base = styles["Normal"]
    new = styles.add_style(name, base.type)
    new.base_style = base


def set_style_font(
    style,
    *,
    name: str,
    size_pt: int,
    bold: bool | None = None,
    italic: bool | None = None,
) -> None:
    if style.font is None:
        return
    style.font.name = name
    style.font.size = Pt(size_pt)
    if bold is not None:
        style.font.bold = bold
    if italic is not None:
        style.font.italic = italic
    # 颜色默认黑色：不显式设置，避免不同 Word 主题干预；如需可再加


def main() -> None:
    repo = Path(__file__).resolve().parents[2]
    src = repo / "doc" / "需求文档" / "reference.default.docx"
    dst = repo / "doc" / "需求文档" / "reference.custom.docx"

    if not src.exists():
        raise SystemExit(f"Missing source reference: {src}")

    doc = Document(str(src))

    # 全局字体：宋体；正文四号（14pt）；表格小五（9pt）；标题加粗
    FONT = "宋体"
    BODY_PT = 14  # 四号
    TABLE_PT = 9  # 小五

    # Caption: 居中（宋体、黑色）
    try:
        cap = doc.styles["Caption"]
    except KeyError:
        ensure_paragraph_style(doc, "Caption")
        cap = doc.styles["Caption"]

    cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_style_font(cap, name=FONT, size_pt=BODY_PT, bold=False, italic=False)

    # Centered: 用于“此处插入图片”占位行
    ensure_paragraph_style(doc, "Centered")
    centered = doc.styles["Centered"]
    centered.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_style_font(centered, name=FONT, size_pt=BODY_PT, bold=False, italic=False)

    # Normal：统一正文中文字体（不强制改英文字体；仅设置 name/size）
    normal = doc.styles["Normal"]
    set_style_font(normal, name=FONT, size_pt=BODY_PT, bold=False, italic=False)

    # Headings：全部加粗
    for i in range(1, 7):
        name = f"Heading {i}"
        try:
            st = doc.styles[name]
        except KeyError:
            continue
        set_style_font(st, name=FONT, size_pt=BODY_PT, bold=True, italic=False)

    # 表格：Table Grid 字体统一小五
    try:
        tbl = doc.styles["Table Grid"]
        if tbl.type == WD_STYLE_TYPE.TABLE:
            set_style_font(tbl, name=FONT, size_pt=TABLE_PT, bold=False, italic=False)
    except KeyError:
        pass

    doc.save(str(dst))
    print(f"Wrote {dst}")


if __name__ == "__main__":
    main()

