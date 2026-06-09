import zipfile
from pathlib import Path


def main() -> None:
    p = Path(__file__).with_name("reference.docx")
    with zipfile.ZipFile(p) as z:
        xml = z.read("word/styles.xml").decode("utf-8", errors="replace")

    key = 'w:styleId="TableGrid"'
    i = xml.find(key)
    if i == -1:
        print("NOT FOUND")
        return
    snippet = xml[i : i + 1600]
    print(snippet)


if __name__ == "__main__":
    main()
