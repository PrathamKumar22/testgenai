import asyncio
import base64
import os
from playwright.async_api import async_playwright
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

SCREENSHOTS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "screenshots")
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

class WebCrawler:
    def __init__(self, base_url: str, depth: str = "standard"):
        self.base_url   = base_url
        self.depth      = depth
        self.visited    = set()
        self.max_pages  = {"shallow": 1, "standard": 3, "deep": 8}.get(depth, 3)
        self.results    = {
            "pages":       [],
            "forms":       [],
            "buttons":     [],
            "links":       [],
            "inputs":      [],
            "nav_items":   [],
            "errors":      [],
            "screenshots": [],
        }

    async def crawl(self):
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page    = await browser.new_page()
            await page.set_extra_http_headers({
                "User-Agent": "TestGenAI-Bot/1.0"
            })
            try:
                await self._crawl_page(page, self.base_url, depth=0)
            except Exception as e:
                self.results["errors"].append(str(e))
            finally:
                await browser.close()
        return self.results

    async def take_screenshot(self, page, label: str) -> str:
        """Take a screenshot and return base64 string."""
        try:
            safe_label = "".join(c if c.isalnum() else "_" for c in label)[:40]
            filename   = f"{safe_label}.png"
            filepath   = os.path.join(SCREENSHOTS_DIR, filename)
            await page.screenshot(path=filepath, full_page=False)
            # Also return base64 for API
            with open(filepath, "rb") as f:
                b64 = base64.b64encode(f.read()).decode("utf-8")
            self.results["screenshots"].append({
                "label":    label,
                "filename": filename,
                "base64":   b64[:100] + "...",  # truncate for storage
            })
            return filename
        except Exception as e:
            return ""

    async def _crawl_page(self, page, url: str, depth: int):
        if url in self.visited or len(self.visited) >= self.max_pages:
            return
        self.visited.add(url)

        try:
            response = await page.goto(
                url, timeout=15000, wait_until="domcontentloaded"
            )
            status = response.status if response else 0

            if status >= 400:
                self.results["errors"].append(f"HTTP {status} on {url}")
                await self.take_screenshot(page, f"error_{status}_{url[:30]}")
                return

            content = await page.content()
            title   = await page.title()
            soup    = BeautifulSoup(content, "html.parser")

            # Screenshot of each page visited
            screenshot_file = await self.take_screenshot(page, f"page_{title[:30] or 'untitled'}")

            self.results["pages"].append({
                "url":        url,
                "title":      title,
                "status":     status,
                "screenshot": screenshot_file,
            })

            # Forms
            for form in soup.find_all("form"):
                inputs = [
                    {
                        "type":        i.get("type", "text"),
                        "name":        i.get("name", ""),
                        "placeholder": i.get("placeholder", ""),
                        "required":    i.has_attr("required"),
                    }
                    for i in form.find_all("input")
                ]
                self.results["forms"].append({
                    "action": form.get("action", ""),
                    "method": form.get("method", "get").upper(),
                    "inputs": inputs,
                    "page":   url,
                })

            # Buttons
            for btn in soup.find_all(["button", "input"]):
                if btn.name == "input" and btn.get("type") not in ["submit","button","reset"]:
                    continue
                text = btn.get_text(strip=True) or btn.get("value","") or btn.get("aria-label","")
                if text:
                    self.results["buttons"].append({
                        "text": text[:100],
                        "type": btn.get("type","button"),
                        "page": url,
                    })

            # Links
            base_domain = urlparse(self.base_url).netloc
            for a in soup.find_all("a", href=True):
                href        = urljoin(url, a["href"])
                text        = a.get_text(strip=True)
                is_internal = urlparse(href).netloc == base_domain
                self.results["links"].append({
                    "href":     href,
                    "text":     text[:80],
                    "internal": is_internal,
                    "page":     url,
                })
                if is_internal and href not in self.visited and depth < 2:
                    await self._crawl_page(page, href, depth+1)

            # Inputs
            for inp in soup.find_all("input"):
                self.results["inputs"].append({
                    "type":        inp.get("type","text"),
                    "name":        inp.get("name",""),
                    "placeholder": inp.get("placeholder",""),
                    "required":    inp.has_attr("required"),
                    "page":        url,
                })

            # Nav items
            for nav in soup.find_all("nav"):
                for item in nav.find_all("a"):
                    text = item.get_text(strip=True)
                    if text:
                        self.results["nav_items"].append({
                            "text": text,
                            "href": item.get("href",""),
                            "page": url,
                        })

        except Exception as e:
            self.results["errors"].append(f"Error on {url}: {str(e)}")
            try:
                await self.take_screenshot(page, f"error_{url[:30]}")
            except:
                pass