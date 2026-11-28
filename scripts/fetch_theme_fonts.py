"""One-off: pull the woff2 subsets the themes need from Google Fonts into fonts/.

Google's css2 endpoint splits each family into unicode-range segments. Only the `latin` and
`thai` segments are kept, matching how the project already ships Taviraj and Noto Sans Thai.
Run once; the files are committed, so nothing at runtime depends on Google.
"""
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "fonts"

WANTED = [
    ("Kanit", ["300", "600"]),
    ("IBM+Plex+Sans+Thai", ["400", "500"]),
    ("Chakra+Petch", ["700"]),
    ("Mitr", ["500"]),
    ("Mali", ["400"]),
    ("Sriracha", ["400"]),
]

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    return data if binary else data.decode("utf-8")


def main():
    FONTS.mkdir(exist_ok=True)
    blocks = []
    for family, weights in WANTED:
        query = f"family={family}:wght@" + (";".join(weights) if len(weights) > 1 else weights[0])
        css = fetch(f"https://fonts.googleapis.com/css2?{query}&display=swap")
        # Google emits a `/* subset */` comment before each @font-face; keep latin and thai only.
        for subset, body in re.findall(r"/\* ([\w-]+) \*/\s*@font-face \{([^}]*)\}", css):
            if subset not in ("latin", "thai"):
                continue
            weight = re.search(r"font-weight: (\d+)", body).group(1)
            rng = re.search(r"unicode-range: ([^;]+);", body).group(1).strip()
            url = re.search(r"url\((.+?)\)", body).group(1)
            name = f"{family.replace('+', '-').lower()}-{weight}-{subset}.woff2"
            target = FONTS / name
            if not target.exists():
                target.write_bytes(fetch(url, binary=True))
            print(f"{name:40} {target.stat().st_size:6,} B")
            blocks.append((family.replace("+", " "), weight, name, rng))

    total = sum((FONTS / n).stat().st_size for _, _, n, _ in blocks)
    print(f"--- {len(blocks)} faces, {total / 1024:.0f} KB ---")



if __name__ == "__main__":
    main()
