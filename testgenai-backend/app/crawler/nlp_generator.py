from typing import List, Dict

class NLPTestGenerator:
    """
    Analyses crawled UI elements and generates
    contextually relevant test cases using rule-based NLP.
    """

    def generate(self, crawl_results: dict) -> List[Dict]:
        tests = []

        # Page load tests
        for page in crawl_results.get("pages", []):
            tests.append({
                "name":     f"Page loads successfully: {page['title'] or page['url']}",
                "type":     "functional",
                "category": "page_load",
            })

        # Form tests (NLP-based)
        for form in crawl_results.get("forms", []):
            tests.append({
                "name":     "Form submits with valid data",
                "type":     "nlp",
                "category": "form_validation",
            })
            for inp in form.get("inputs", []):
                inp_type = inp.get("type", "text")
                name     = inp.get("name", "field")
                required = inp.get("required", False)

                if inp_type == "email":
                    tests.append({
                        "name":     f"Email field '{name}' rejects invalid format",
                        "type":     "nlp",
                        "category": "input_validation",
                    })
                if inp_type == "password":
                    tests.append({
                        "name":     f"Password field '{name}' masks input correctly",
                        "type":     "nlp",
                        "category": "security",
                    })
                    tests.append({
                        "name":     "Login form rejects empty password",
                        "type":     "nlp",
                        "category": "form_validation",
                    })
                if required:
                    tests.append({
                        "name":     f"Required field '{name}' shows error when empty",
                        "type":     "nlp",
                        "category": "form_validation",
                    })

        # Button tests
        seen_buttons = set()
        for btn in crawl_results.get("buttons", []):
            text = btn.get("text", "").lower()
            if text in seen_buttons:
                continue
            seen_buttons.add(text)

            tests.append({
                "name":     f"Button '{btn['text'][:40]}' is clickable",
                "type":     "functional",
                "category": "ui_interaction",
            })

            if any(w in text for w in ["login", "sign in", "log in"]):
                tests.append({
                    "name":     "Login button triggers authentication flow",
                    "type":     "nlp",
                    "category": "auth_flow",
                })
            if any(w in text for w in ["search", "find", "look"]):
                tests.append({
                    "name":     "Search functionality returns relevant results",
                    "type":     "nlp",
                    "category": "search",
                })
            if any(w in text for w in ["submit", "send", "save"]):
                tests.append({
                    "name":     "Form submission triggers correct response",
                    "type":     "nlp",
                    "category": "form_submission",
                })
            if any(w in text for w in ["cart", "buy", "checkout", "purchase"]):
                tests.append({
                    "name":     "Purchase flow completes without errors",
                    "type":     "nlp",
                    "category": "ecommerce",
                })

        # Link tests
        internal_links = [l for l in crawl_results.get("links", []) if l.get("internal")]
        if internal_links:
            tests.append({
                "name":     f"All {len(internal_links)} internal navigation links are valid",
                "type":     "functional",
                "category": "navigation",
            })

        external_links = [l for l in crawl_results.get("links", []) if not l.get("internal")]
        if external_links:
            tests.append({
                "name":     f"External links ({len(external_links)}) open correctly",
                "type":     "functional",
                "category": "navigation",
            })

        # Nav tests
        if crawl_results.get("nav_items"):
            tests.append({
                "name":     "Navigation menu items are all accessible",
                "type":     "functional",
                "category": "navigation",
            })

        # Generic always-run tests
        tests += [
            {"name": "Page title is descriptive and meaningful", "type": "nlp",        "category": "seo"},
            {"name": "No broken images detected on page",        "type": "functional", "category": "media"},
            {"name": "Page responds within acceptable time",     "type": "functional", "category": "performance"},
            {"name": "404 error page is handled gracefully",     "type": "functional", "category": "error_handling"},
        ]

        # Deduplicate
        seen  = set()
        final = []
        for t in tests:
            if t["name"] not in seen:
                seen.add(t["name"])
                final.append(t)

        return final[:20]

    def parse_natural_language(self, text: str) -> list:
        """
        Convert plain English test descriptions into structured test cases.
        Example: "Test if login rejects empty password" → NLP test case
        """
        if not text or not text.strip():
            return []

        intent_map = [
            (["login", "sign in", "authenticate"],                 "auth_flow"),
            (["password", "passwd"],                               "security"),
            (["register", "signup", "sign up", "create account"], "auth_flow"),
            (["logout", "sign out"],                               "auth_flow"),
            (["form", "submit", "fill"],                           "form_validation"),
            (["empty", "blank", "required", "mandatory"],          "form_validation"),
            (["email", "valid email", "invalid email"],            "input_validation"),
            (["input", "field", "textbox", "textarea"],            "input_validation"),
            (["navigate", "navigation", "link", "click", "go to"],"navigation"),
            (["menu", "navbar", "header", "footer"],               "navigation"),
            (["redirect", "page", "load", "open"],                 "page_load"),
            (["search", "find", "query", "results"],               "search"),
            (["secure", "security", "xss", "injection"],          "security"),
            (["https", "ssl", "certificate"],                      "security"),
            (["fast", "slow", "speed", "performance", "time"],    "performance"),
            (["load time", "response time", "timeout"],            "performance"),
            (["display", "visible", "show", "appear", "render"],  "ui_interaction"),
            (["button", "checkbox", "dropdown", "select"],         "ui_interaction"),
            (["mobile", "responsive", "screen", "resize"],         "ui_interaction"),
            (["cart", "checkout", "payment", "order", "buy"],      "ecommerce"),
            (["product", "price", "discount", "coupon"],           "ecommerce"),
        ]

        starters = [
            "test if", "test that", "test whether", "test the",
            "check if", "check that", "check whether", "check the",
            "verify if", "verify that", "verify whether", "verify the",
            "ensure", "make sure", "confirm", "validate",
            "assert", "assert that",
        ]

        functional_words = ["load", "open", "click", "navigate", "redirect", "display"]

        results = []
        lines   = [l.strip() for l in text.strip().split("\n") if l.strip()]

        for line in lines:
            lower = line.lower()

            core = lower
            for s in starters:
                if core.startswith(s):
                    core = core[len(s):].strip()
                    break

            category = "user_defined"
            for keywords, cat in intent_map:
                if any(kw in lower for kw in keywords):
                    category = cat
                    break

            test_type = "nlp"
            if any(w in lower for w in functional_words):
                test_type = "functional"

            name = line.strip()
            if not name[0].isupper():
                name = name[0].upper() + name[1:]
            name = name.rstrip(".")

            results.append({
                "name":     name,
                "type":     test_type,
                "category": category,
                "source":   "natural_language",
            })

        return results