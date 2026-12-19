"""Render the Builder Kickoff approval one-pager to /downloads/builder-kickoff-approval.pdf.
Usage (from the repo root): python3 scripts/approval-doc/render.py   (needs: pip install playwright)"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "scripts/approval-doc/builder-kickoff-approval.html"
OUT = ROOT / "downloads/builder-kickoff-approval.pdf"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto(SRC.as_uri())
        await pg.evaluate("document.fonts.ready")
        await pg.pdf(path=str(OUT), format="Letter", print_background=True, prefer_css_page_size=True)
        await pg.set_viewport_size({"width": 816, "height": 1056})
        await pg.screenshot(path=str(ROOT / "scripts/approval-doc/preview.png"))
        await b.close()
    print(OUT, OUT.stat().st_size)

asyncio.run(main())
