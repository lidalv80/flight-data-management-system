import sys
import zipfile
import re
from pathlib import Path


def main() -> None:
    p = Path(sys.argv[1]).expanduser().resolve()
    with zipfile.ZipFile(p) as z:
        xml = z.read("word/document.xml").decode("utf-8", errors="replace")

    start = xml.find("<w:tbl")
    if start == -1:
        print("NO_TABLE_FOUND")
        return

    # Tokenize from the first <w:tbl ...> and balance open/close tags.
    depth = 1
    pos = start + len("<w:tbl")
    end = -1
    # Important: avoid matching <w:tblPr>, <w:tblGrid>, etc.
    token_re = re.compile(r"<w:tbl(?:\s|>)|</w:tbl>")
    for m in token_re.finditer(xml, pos):
        tok = m.group(0)
        if tok.startswith("<w:tbl"):
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                end = m.end()
                break

    if end == -1:
        print("TABLE_PARSE_FAILED")
        return

    snippet = xml[start:end]
    print(snippet[:2000])


if __name__ == "__main__":
    main()
