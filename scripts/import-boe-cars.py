"""Generate the car value lookup from the official BOE HTML for a given year.

Usage: python scripts/import-boe-cars.py 2026 path/to/boe.html
Source for 2026: https://www.boe.es/eli/es/o/2025/12/17/hac1501/dof/spa/html
"""

import gzip
import json
import re
import sys
from collections import defaultdict
from html import unescape
from pathlib import Path


def cell_text(cell):
    return " ".join(unescape(re.sub(r"<[^>]*>", "", cell)).split())


def read_brands(html, year):
    annex = html.split(">ANEXO I</h5>", 1)[1]
    cars, after_cars = annex.split("Precios medios de autocaravanas usadas", 1)
    if f"{year} Valor euros" not in cars or "ANEXO II" not in after_cars:
        raise ValueError(f"No se localizó el anexo de turismos del ejercicio {year}")

    brands = defaultdict(list)
    for table in re.findall(r"<table\b[^>]*>(.*?)</table>", cars, re.S):
        header, body = table.split("<tbody>", 1)
        brand = cell_text(re.search(r"<th\b[^>]*>Marca:\s*(.*?)</th>", header, re.S)[1])
        for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", body, re.S):
            cells = [cell_text(cell) for cell in re.findall(r"<td\b[^>]*>(.*?)</td>", row, re.S)]
            model, start, end, cc, _, fuel, kw, cvf, cv, value = cells
            if not re.fullmatch(r"[\d.]+", value):
                raise ValueError(f"Valor BOE inesperado en {brand} {model}: {value!r}")
            brands[brand].append([model, start, end, fuel, kw, cv, int(value.replace(".", "")), cc, cvf])
    if not brands:
        raise ValueError("El catálogo está vacío")
    return brands


def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"


def write_catalog(year, brands):
    destination = Path(__file__).resolve().parents[1] / "public" / "boe-cars" / str(year)
    destination.mkdir(parents=True, exist_ok=True)
    index = {}
    groups = []
    group = {}
    for brand, rows in sorted(brands.items()):
        if group and len(encode(group).encode()) + len(encode(rows).encode()) > 300_000:
            groups.append(group)
            group = {}
        index[brand] = len(groups)
        group[brand] = rows
    groups.append(group)
    for number, group in enumerate(groups):
        (destination / f"{number}.json.gz").write_bytes(gzip.compress(encode(group).encode(), mtime=0))
    (destination / "index.json").write_text(encode(index), encoding="utf-8")
    print(f"{year}: {len(brands)} marcas, {sum(map(len, brands.values()))} versiones")


if __name__ == "__main__":
    year, source = sys.argv[1:]
    write_catalog(int(year), read_brands(Path(source).read_text(encoding="utf-8"), year))
