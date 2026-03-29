from sentence_transformers import SentenceTransformer, util
import torch
from typing import Optional
import re

# Load once — reused across all requests
_model = None

def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        print("🔄 Loading sentence transformer model...")
        _model = SentenceTransformer("all-MiniLM-L6-v2")
        print("✓ Self-healing model loaded")
    return _model


class SelfHealingEngine:
    """
    When a target element can't be found by its original selector,
    this engine searches all available elements semantically and
    finds the closest match using sentence embeddings.
    """

    def __init__(self):
        self.model    = get_model()
        self.heal_log = []

    def find_best_match(
        self,
        original_text: str,
        candidates:    list[str],
        threshold:     float = 0.55,
    ) -> dict:
        """
        Given an original element text and a list of candidate texts,
        return the best semantic match above the threshold.

        Returns:
            {
                "found":       bool,
                "match":       str | None,
                "score":       float,
                "index":       int | None,
                "explanation": str,
            }
        """
        if not candidates:
            return {
                "found":       False,
                "match":       None,
                "score":       0.0,
                "index":       None,
                "explanation": "No candidates available",
            }

        orig_emb  = self.model.encode(original_text,  convert_to_tensor=True)
        cand_embs = self.model.encode(candidates,     convert_to_tensor=True)
        scores    = util.cos_sim(orig_emb, cand_embs)[0]

        best_idx   = int(torch.argmax(scores))
        best_score = float(scores[best_idx])
        best_match = candidates[best_idx]

        found = best_score >= threshold

        if found:
            explanation = (
                f"Healed: '{original_text}' → '{best_match}' "
                f"(similarity: {best_score:.1%})"
            )
        else:
            explanation = (
                f"Could not heal: best match '{best_match}' "
                f"scored only {best_score:.1%} (threshold: {threshold:.0%})"
            )

        self.heal_log.append({
            "original":    original_text,
            "matched":     best_match if found else None,
            "score":       round(best_score, 3),
            "healed":      found,
            "explanation": explanation,
        })

        return {
            "found":       found,
            "match":       best_match if found else None,
            "score":       round(best_score, 3),
            "index":       best_idx   if found else None,
            "explanation": explanation,
        }

    def heal_test_case(self, test: dict, crawl_results: dict) -> dict:
        """
        Try to heal a failed test case by finding semantically
        similar elements in the current crawl results.

        Returns the test with healing info attached.
        """
        test_name = test.get("name", "")
        category  = test.get("category", "")
        healed    = False
        heal_info = None

        # Collect all available element texts from page
        candidates = []

        for btn in crawl_results.get("buttons", []):
            text = btn.get("text", "").strip()
            if text:
                candidates.append(f"button: {text}")

        for form in crawl_results.get("forms", []):
            for inp in form.get("inputs", []):
                name = inp.get("name","") or inp.get("placeholder","")
                if name:
                    candidates.append(f"input: {name}")

        for link in crawl_results.get("links", []):
            text = link.get("text","").strip()
            if text and len(text) > 2:
                candidates.append(f"link: {text}")

        for nav in crawl_results.get("nav_items", []):
            text = nav.get("text","").strip()
            if text:
                candidates.append(f"nav: {text}")

        if candidates:
            result = self.find_best_match(test_name, candidates)
            if result["found"]:
                healed    = True
                heal_info = result

        return {
            **test,
            "healed":    healed,
            "heal_info": heal_info,
        }

    def heal_batch(self, failed_tests: list, crawl_results: dict) -> list:
        """Heal multiple failed tests at once."""
        return [self.heal_test_case(t, crawl_results) for t in failed_tests]

    def get_heal_summary(self) -> dict:
        total  = len(self.heal_log)
        healed = sum(1 for h in self.heal_log if h["healed"])
        return {
            "total_attempted": total,
            "healed":          healed,
            "failed":          total - healed,
            "heal_rate":       round(healed / total * 100, 1) if total else 0,
            "log":             self.heal_log,
        }


def simulate_self_healing(
    test_name:     str,
    current_page_elements: list[str],
    threshold: float = 0.55,
) -> dict:
    """
    Standalone function to demonstrate self-healing.
    Used by the API endpoint.
    """
    engine = SelfHealingEngine()
    return engine.find_best_match(test_name, current_page_elements, threshold)