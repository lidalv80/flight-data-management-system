"""
Post-process a Pandoc-generated DOCX to make tables:
- use Word built-in table style id **TableGrid** (gridlines / black borders via style)
- prefer autofit / auto table width
- remove explicit tblGrid column widths (Pandoc often emits fixed gridCol widths)

Usage:
  python patch_exported_docx_tables.py input.docx
  python patch_exported_docx_tables.py input.docx output.docx
"""

from __future__ import annotations

import io
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path


NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def q(tag: str) -> str:
    return f"{{{NS['w']}}}{tag}"


def sub(parent: ET.Element, tag: str, **attrs: str) -> ET.Element:
    el = ET.SubElement(parent, q(tag))
    for k, v in attrs.items():
        el.set(q(k), v)
    return el


def ensure_tbl_pr(tbl: ET.Element) -> ET.Element:
    tbl_pr = tbl.find("w:tblPr", NS)
    if tbl_pr is None:
        tbl_pr = ET.Element(q("tblPr"))
        tbl.insert(0, tbl_pr)
    return tbl_pr


def set_tbl_style(tbl_pr: ET.Element, style_id: str) -> None:
    el = tbl_pr.find("w:tblStyle", NS)
    if el is None:
        el = ET.SubElement(tbl_pr, q("tblStyle"))
    el.set(q("val"), style_id)


def set_autofit(tbl_pr: ET.Element) -> None:
    # tblLayout autofit
    el = tbl_pr.find("w:tblLayout", NS)
    if el is None:
        el = ET.SubElement(tbl_pr, q("tblLayout"))
    el.set(q("type"), "autofit")

    # table width auto
    tw = tbl_pr.find("w:tblW", NS)
    if tw is None:
        tw = ET.SubElement(tbl_pr, q("tblW"))
    tw.set(q("type"), "auto")
    tw.set(q("w"), "0")


def ensure_black_tbl_borders(tbl_pr: ET.Element) -> None:
    borders = tbl_pr.find("w:tblBorders", NS)
    if borders is None:
        borders = ET.SubElement(tbl_pr, q("tblBorders"))
    for child in list(borders):
        borders.remove(child)

    def b(tag: str) -> None:
        el = ET.SubElement(borders, q(tag))
        el.set(q("val"), "single")
        el.set(q("sz"), "4")
        el.set(q("space"), "0")
        el.set(q("color"), "000000")

    for tag in ("top", "left", "bottom", "right", "insideH", "insideV"):
        b(tag)


def clear_tbl_grid_widths(tbl: ET.Element) -> None:
    tbl_grid = tbl.find("w:tblGrid", NS)
    if tbl_grid is None:
        return
    for gc in list(tbl_grid.findall("w:gridCol", NS)):
        tbl_grid.remove(gc)


def clear_cell_widths(tbl: ET.Element) -> None:
    for tc in tbl.findall(".//w:tc", NS):
        tc_pr = tc.find("w:tcPr", NS)
        if tc_pr is None:
            continue
        tc_w = tc_pr.find("w:tcW", NS)
        if tc_w is not None:
            tc_pr.remove(tc_w)


def patch_document_xml(xml_bytes: bytes, style_id: str = "TableGrid") -> bytes:
    ET.register_namespace("w", NS["w"])
    root = ET.fromstring(xml_bytes)

    for tbl in root.findall(".//w:tbl", NS):
        tbl_pr = ensure_tbl_pr(tbl)
        set_tbl_style(tbl_pr, style_id)
        set_autofit(tbl_pr)
        ensure_black_tbl_borders(tbl_pr)
        clear_tbl_grid_widths(tbl)
        clear_cell_widths(tbl)

    buf = io.BytesIO()
    ET.ElementTree(root).write(buf, encoding="UTF-8", xml_declaration=True)
    return buf.getvalue()


def patch_docx(in_path: Path, out_path: Path) -> None:
    in_bytes = in_path.read_bytes()
    in_z = zipfile.ZipFile(io.BytesIO(in_bytes), "r")
    out_buf = io.BytesIO()
    out_z = zipfile.ZipFile(out_buf, "w", compression=zipfile.ZIP_DEFLATED)

    try:
        for item in in_z.infolist():
            payload = in_z.read(item.filename)
            if item.filename == "word/document.xml":
                payload = patch_document_xml(payload)
            out_z.writestr(item, payload)
    finally:
        in_z.close()
        out_z.close()

    out_path.write_bytes(out_buf.getvalue())


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("usage: patch_exported_docx_tables.py input.docx [output.docx]")
    in_path = Path(sys.argv[1]).expanduser().resolve()
    out_path = Path(sys.argv[2]).expanduser().resolve() if len(sys.argv) >= 3 else in_path
    patch_docx(in_path, out_path)
    print(out_path)


if __name__ == "__main__":
    main()
