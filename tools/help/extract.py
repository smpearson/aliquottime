#!/usr/bin/env python3
"""Reads what the help pages need from a checkout of the platform and writes it as JSON.

    python3 tools/help/extract.py PLATFORM_CHECKOUT > tools/help/data/platform.json

Read-only. It imports the settings registry and the instrument-type rules from the
checkout (the same lists the app's Core settings draws), and reads the Settings
sections, the guides' walkthrough steps and the version label from the frontend source.
Nothing here is written by hand, so the help pages follow the platform when it changes.
"""
from __future__ import annotations

import dataclasses
import json
import re
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(root))

from backend.platform_core import settings_registry as reg  # noqa: E402
from backend.platform_core import types as types_mod  # noqa: E402

LEFT_OUT_SECTIONS = {"developer"}  # Settings the developer alone sees


def plain(v):
    if isinstance(v, (str, int, float, bool)) or v is None:
        return v
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    if isinstance(v, dict):
        return {str(k): plain(x) for k, x in v.items()}
    return str(v)


def settings():
    out = []
    for s in reg.SETTINGS:
        if s.section.split(".")[0] in LEFT_OUT_SECTIONS:
            continue
        d = {f.name: plain(getattr(s, f.name)) for f in dataclasses.fields(s)}
        if s.secret:
            d["default"] = ""
        out.append(d)
    return out


def type_rules():
    return [{f.name: plain(getattr(r, f.name)) for f in dataclasses.fields(r)} for r in types_mod.RULES]


def section_blurbs():
    """The one line under each Settings section's title (SectionPage.tsx SECTION_BLURBS)."""
    src = (root / "frontend/components/Settings/SectionPage.tsx").read_text()
    body = src[src.index("export const SECTION_BLURBS"):]
    body = body[: body.index("\n};")]
    return dict(re.findall(r"^\s*(\w+):\s*'((?:[^'\\]|\\.)*)',", body, re.M))


def type_rule_sections():
    """The headings Instrument types draws its rules under (TypesPanel.tsx SECTIONS)."""
    src = (root / "frontend/components/Settings/TypesPanel.tsx").read_text()
    body = src[src.index("const SECTIONS"):]
    body = body[: body.index("\n];")]
    return [{"id": a, "label": b} for a, b in re.findall(r"\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)'\s*\}", body)]


def settings_groups():
    src = (root / "frontend/components/Settings/SectionPage.tsx").read_text()
    body = src[src.index("export const GROUPS"):]
    body = body[: body.index("export const SECTIONS")]
    groups = []
    for g in re.finditer(r"heading:\s*'([^']+)',\s*sections:\s*\[(.*?)\n  \},", body, re.S):
        sections = []
        text = g.group(2)
        for m in re.finditer(r"\{\s*(?://[^\n]*\n\s*)*id:\s*'([^']+)',\s*label:\s*'([^']+)',\s*ready:\s*true(,\s*tabs:\s*\[(.*?)\]\s*,?)?\s*\}", text, re.S):
            tabs = [{"id": t[0], "label": t[1]} for t in re.findall(r"\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)',\s*ready:\s*true\s*\}", m.group(4) or "")]
            sections.append({"id": m.group(1), "label": m.group(2), "tabs": tabs})
        groups.append({"heading": g.group(1), "sections": sections})
    return groups


def start_walk_words():
    """The booking walk's "Make a booking" words, as lib/startBooking.ts writes them for the
    default way to start a booking (click or drag)."""
    src = (root / "frontend/lib/startBooking.ts").read_text()
    opens = re.search(r"const FORM_OPENS\s*=\s*(['`])(.*?)\1", src, re.S).group(2)
    words = re.search(r"click_or_drag:\s*`(.*?)`", src, re.S).group(1)
    return words.replace("${FORM_OPENS}", opens)


def walks():
    src = (root / "frontend/lib/guideWalks.ts").read_text()
    out = {}
    for w in re.finditer(r"\n  (\w+): \{\s*page: '([^']+)',\s*steps: \[(.*?)\n    \],\n  \},", src, re.S):
        steps = []
        for s in re.finditer(r"\{(.*?)\n      \},", w.group(3), re.S):
            block = s.group(1)
            get = lambda k: (re.search(rf"\b{k}:\s*'((?:[^'\\]|\\.)*)'", block) or [None, None])[1]
            text = get("text")
            if text is None and "START_WALK" in block:
                text = start_walk_words()
            steps.append({"target": get("target"), "title": get("title"), "text": (text or "").replace("\\'", "'"), "needs": get("needs")})
        out[w.group(1)] = {"page": w.group(2), "steps": steps}
    return out


def version():
    src = (root / "frontend/lib/version.ts").read_text()
    m = re.search(r"PLATFORM_VERSION = '([^']+)'", src)
    return m.group(1) if m else ""


def commit():
    try:
        return subprocess.run(["git", "-C", str(root), "rev-parse", "--short=9", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return ""


json.dump({
    "platform": {"version": version(), "commit": commit()},
    "settings_groups": settings_groups(),
    "section_blurbs": section_blurbs(),
    "settings": settings(),
    "type_rules": type_rules(),
    "type_rule_sections": type_rule_sections(),
    "walks": walks(),
}, sys.stdout, indent=1, ensure_ascii=False)
sys.stdout.write("\n")
