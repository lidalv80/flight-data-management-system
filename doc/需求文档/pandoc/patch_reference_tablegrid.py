"""
Patch pandoc/reference.docx so the built-in Word table style "TableGrid"
has explicit black borders + autofit-friendly table properties.

This improves Pandoc-generated DOCX tables when using:
  --reference-doc pandoc/reference.docx -L pandoc/table-docx.lua
"""

from __future__ import annotations

import io
import zipfile
from pathlib import Path
import xml.etree.ElementTree as ET


NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def _q(tag: str) -> str:
    return f"{{{NS['w']}}}{tag}"


def _subel(parent: ET.Element, tag: str, **attrs: str) -> ET.Element:
    el = ET.SubElement(parent, _q(tag))
    for k, v in attrs.items():
        # WordprocessingML uses namespaced attributes like w:type="..."
        el.set(_q(k), v)
    return el


def _ensure_tblpr(style_el: ET.Element) -> ET.Element:
    tblpr = style_el.find("w:tblPr", NS)
    if tblpr is None:
        # tblPr should be the first child for table styles in practice; append if missing.
        tblpr = ET.Element(_q("tblPr"))
        style_el.insert(0, tblpr)
    return tblpr


def _set_or_replace(tblpr: ET.Element, tag: str, **attrs: str) -> None:
    t = tblpr.find(f"w:{tag}", NS)
    if t is not None:
        tblpr.remove(t)
    _subel(tblpr, tag, **attrs)


def _ensure_tbl_borders(tblpr: ET.Element) -> None:
    borders = tblpr.find("w:tblBorders", NS)
    if borders is None:
        borders = ET.SubElement(tblpr, _q("tblBorders"))

    # Clear existing children to avoid duplicates / odd combinations.
    for child in list(borders):
        borders.remove(child)

    def border(tag: str) -> None:
        b = ET.SubElement(borders, _q(tag))
        b.set(_q("val"), "single")
        b.set(_q("sz"), "4")  # 1/8 pt units; 4 => 0.5pt (thin black line)
        b.set(_q("space"), "0")
        b.set(_q("color"), "000000")

    for tag in ("top", "left", "bottom", "right", "insideH", "insideV"):
        border(tag)


def patch_styles_xml(styles_xml: bytes) -> bytes:
    ET.register_namespace("w", NS["w"])
    root = ET.fromstring(styles_xml)

    # Find w:style[@w:styleId="TableGrid"] (built-in grid table)
    target = None
    for style in root.findall("w:style", NS):
        if style.get(_q("styleId")) == "TableGrid" and style.get(_q("type")) == "table":
            target = style
            break

    if target is None:
        raise RuntimeError('Could not find w:style w:styleId="TableGrid" in word/styles.xml')

    tblpr = _ensure_tblpr(target)

    # Autofit + auto table width encourages Word to size columns to content.
    _set_or_replace(tblpr, "tblLayout", type="autofit")
    _set_or_replace(tblpr, "tblW", type="auto", w="0")

    _ensure_tbl_borders(tblpr)

    # Serialize with default_namespace trick to keep prefixes stable enough for Word.
    buf = io.BytesIO()
    tree = ET.ElementTree(root)
    tree.write(buf, encoding="UTF-8", xml_declaration=True)
    return buf.getvalue()


def patch_docx(path: Path) -> None:
    data = path.read_bytes()
    in_z = zipfile.ZipFile(io.BytesIO(data), "r")
    out_buf = io.BytesIO()
    out_z = zipfile.ZipFile(out_buf, "w", compression=zipfile.ZIP_DEFLATED)

    try:
        for item in in_z.infolist():
            payload = in_z.read(item.filename)
            if item.filename == "word/styles.xml":
                payload = patch_styles_xml(payload)
            out_z.writestr(item, payload)
    finally:
        in_z.close()
        out_z.close()

    path.write_bytes(out_buf.getvalue())


def main() -> None:
    here = Path(__file__).resolve().parent
    ref = here / "reference.docx"
    if not ref.exists():
        raise SystemExit(f"Missing reference docx: {ref}")
    patch_docx(ref)
    print(f"Patched: {ref}")


if __name__ == "__main__":
    main()
