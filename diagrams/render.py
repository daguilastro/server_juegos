#!/usr/bin/env python3
"""Genera las vistas C&C locales desde los modelos JSON con Python y librsvg."""

import json
import subprocess
from html import escape
from pathlib import Path

from PIL import ImageFont

BASE = Path(__file__).resolve().parent
BG, FG = "#121212", "#f4f4f4"
FONT = "DejaVu Sans"


def text(x, y, value, size=16, *, anchor="middle", style="normal", color=FG):
    face = "DejaVuSans" + {"normal": "", "bold": "-Bold", "italic": "-Oblique"}[style]
    font = ImageFont.truetype(face + ".ttf", size)
    width = font.getlength(value)
    attrs = {"normal": "", "bold": 'font-weight="bold"', "italic": 'font-style="italic"'}
    svg = (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
           f'fill="{color}" {attrs[style]}>{escape(value)}</text>')
    return svg, width


def rect(x, y, w, h, stroke=FG, extra=""):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" '
            f'fill="{BG}" stroke="{stroke}" {extra}/>')


def component(node):
    x, y, w, h = node["box"]
    cx, cy = x + w/2, y + h/2
    if node.get("cylinder"):
        cy += 10
        yield (f'<path d="M{x},{y+15} a{w/2},15 0 0 1 {w},0 v{h-30} '
               f'a{w/2},15 0 0 1 -{w},0 Z" stroke="{FG}" fill="{BG}"/>')
        yield f'<ellipse cx="{cx}" cy="{y+15}" rx="{w/2}" ry="15" stroke="{FG}" fill="{BG}"/>'
    else:
        yield rect(x, y, w, h)
    for label, style, offset, size in [
        (node["name"], "bold", -19, 18),
        ("«" + node["type"] + "»", "italic", 6, 16),
        (node["detail"], "normal", 30, 16),
    ]:
        element, width = text(cx, cy + offset, label, size, style=style)
        if width > w - 12:
            raise ValueError(f"Texto demasiado ancho: {label}")
        yield element


def intersects(a, b, box):
    x, y, w, h = box
    return (min(a[0], b[0]) < x+w and max(a[0], b[0]) > x and
            min(a[1], b[1]) < y+h and max(a[1], b[1]) > y)


def angle_at(point, path):
    x, y = point
    for (a, b), (c, d) in zip(path, path[1:]):
        if min(a,c) <= x <= max(a,c) and min(b,d) <= y <= max(b,d):
            if a == c:
                return 90 if b < d else -90
            return 0 if a < c else 180
    raise ValueError(f"{point} fuera del conector {path}")


def connections(nodes, links):
    # Las líneas se dibujan antes que las interfaces para separar los cruces.
    labels = []
    for link in links:
        points = link["points"]
        for a, b in zip(points, points[1:]):
            if (a[0] == b[0]) == (a[1] == b[1]):
                raise ValueError(f"Tramo inválido: {a} a {b}")
            for node in nodes.values():
                if intersects(a, b, node["box"]):
                    raise ValueError(f'{link["label"]} atraviesa {node["name"]}')
        coords = " ".join(f"{x},{y}" for x, y in points)
        for color, width in [(BG, 9), (FG, 1.4)]:
            yield f'<polyline points="{coords}" stroke="{color}" stroke-width="{width}" fill="none"/>'
        x, y = link["at"]
        angle_at((x, y), points)
        label, w = text(x, y+5, "«" + link["label"] + "»", 15, style="italic")
        box = (x-w/2-6, y-12, w+12, 24)
        for other in links:
            if other is not link and any(intersects(a, b, box) for a, b in zip(other["points"], other["points"][1:])):
                raise ValueError(f'La etiqueta {link["label"]} tapa otra línea')
        labels.append(rect(*box, stroke="none") + label)

    for link in links:
        points = link["points"]
        for role, (px, py) in [("required", points[0]), ("provided", points[-1])]:
            x, y, w, h = nodes[link[role]]["box"]
            if not ((px in (x, x+w) and y <= py <= y+h) or (py in (y, y+h) and x <= px <= x+w)):
                raise ValueError(f'Puerto fuera de {link[role]}: {px}, {py}')
            yield rect(px-5, py-5, 10, 10)
        x, y = link["assembly"]
        angle = angle_at((x, y), points)
        # La copa corresponde al consumidor y la bola al proveedor.
        yield (f'<g transform="translate({x} {y}) rotate({angle})" stroke="{FG}" fill="{BG}">'
               '<path d="M0,-11 A11,11 0 0 0 0,11" fill="none"/>'
               '<circle r="6.5"/></g>')
    yield from labels


def render(model):
    w, h = model["canvas"]
    yield (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
           f'width="{w}" height="{h}" font-family="{FONT}" stroke-width="1.4">')
    yield f'<title>{escape(model["title"])}</title>'
    yield rect(1, 1, w-2, h-2)
    yield text(40, 53, model["title"], 24, anchor="start", style="bold")[0]
    yield text(w-40, 52, model["view"], 17, anchor="end", color="#cccccc")[0]
    for group in model["groups"]:
        x, y, width, height = group["box"]
        yield rect(x, y, width, height, extra='stroke-dasharray="6 5"')
        yield text(x+16, y+28, group["name"], 17, anchor="start", style="bold")[0]
        yield text(x+16, y+51, group["detail"], 14, anchor="start", color="#cccccc")[0]
    for node in model["nodes"].values():
        yield from component(node)
    yield from connections(model["nodes"], model["connectors"])
    for i, note in enumerate(model["notes"]):
        yield text(40, h-51+26*i, note, 15, anchor="start", color="#d5d5d5")[0]
    yield "</svg>"


if __name__ == "__main__":
    for path in sorted(BASE.glob("*.modelo.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        svg = path.with_suffix("").with_suffix(".svg")
        svg.write_text("\n".join(render(data)), encoding="utf-8")
        subprocess.run(["rsvg-convert", "-z", "2", "-o", svg.with_suffix(".png"), svg], check=True)
        print(f'{svg.stem}: {len(data["nodes"])} componentes, {len(data["connectors"])} conectores')
