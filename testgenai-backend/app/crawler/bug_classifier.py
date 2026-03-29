import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
import pickle
import os

# ── Training Data ─────────────────────────────────────────────────────────────
# Real-world inspired error patterns labelled by severity
TRAINING_DATA = [
    # CRITICAL
    ("login form accepts empty password",                          "critical"),
    ("authentication bypass detected",                            "critical"),
    ("checkout flow crashes at payment step",                     "critical"),
    ("database connection error on form submit",                  "critical"),
    ("user data exposed in response",                             "critical"),
    ("payment form submits without validation",                   "critical"),
    ("session token not invalidated after logout",                "critical"),
    ("SQL injection vulnerability in search field",               "critical"),
    ("password field sends data in plain text",                   "critical"),
    ("registration allows duplicate emails",                      "critical"),
    ("admin panel accessible without login",                      "critical"),
    ("cart total calculation is incorrect",                       "critical"),
    ("form submits with invalid credit card",                     "critical"),
    ("critical api endpoint returns 500",                         "critical"),
    ("user can access other user accounts",                       "critical"),

    # MAJOR
    ("navigation link returns 404 error",                         "major"),
    ("search bar returns no results for valid query",             "major"),
    ("image fails to load on product page",                       "major"),
    ("mobile menu does not close after selection",                "major"),
    ("form validation error message not shown",                   "major"),
    ("button unresponsive on first click",                        "major"),
    ("page takes more than 5 seconds to load",                    "major"),
    ("dropdown menu items overlap on mobile",                     "major"),
    ("email field accepts invalid email format",                  "major"),
    ("required field does not show error when empty",             "major"),
    ("back button causes page to reload incorrectly",             "major"),
    ("filter results do not update on selection",                 "major"),
    ("date picker does not validate past dates",                  "major"),
    ("file upload fails for valid file types",                    "major"),
    ("pagination skips pages incorrectly",                        "major"),

    # MINOR
    ("button hover color does not change",                        "minor"),
    ("footer link text is misaligned",                            "minor"),
    ("placeholder text remains after input",                      "minor"),
    ("tooltip appears in wrong position",                         "minor"),
    ("font size inconsistent across headings",                    "minor"),
    ("icon not aligned with button text",                         "minor"),
    ("breadcrumb trail missing on inner pages",                   "minor"),
    ("scroll position not reset on page navigation",              "minor"),
    ("animation stutters on slow connections",                    "minor"),
    ("logo slightly pixelated on retina display",                 "minor"),
    ("spacing between form fields is uneven",                     "minor"),
    ("social media icons too small on mobile",                    "minor"),
    ("404 page missing return to home link",                      "minor"),
    ("print stylesheet not optimised",                            "minor"),
    ("colour contrast slightly below standard",                   "minor"),
]

SEVERITY_LABELS  = ["critical", "major", "minor"]
MODEL_PATH       = os.path.join(os.path.dirname(__file__), "classifier_model.pkl")


class BugSeverityClassifier:
    def __init__(self):
        self.model    = None
        self.is_ready = False
        self._load_or_train()

    def _load_or_train(self):
        """Load saved model or train a fresh one."""
        if os.path.exists(MODEL_PATH):
            try:
                with open(MODEL_PATH, "rb") as f:
                    self.model = pickle.load(f)
                self.is_ready = True
                print("✓ Bug classifier loaded from disk")
                return
            except Exception:
                pass
        self._train()

    def _train(self):
        """Train a TF-IDF + Random Forest pipeline."""
        texts  = [t[0] for t in TRAINING_DATA]
        labels = [t[1] for t in TRAINING_DATA]

        self.model = Pipeline([
            ("tfidf", TfidfVectorizer(
                ngram_range   = (1, 2),
                max_features  = 500,
                sublinear_tf  = True,
            )),
            ("clf", RandomForestClassifier(
                n_estimators  = 100,
                random_state  = 42,
                class_weight  = "balanced",
            )),
        ])

        self.model.fit(texts, labels)

        # Save to disk so we don't retrain every restart
        with open(MODEL_PATH, "wb") as f:
            pickle.dump(self.model, f)

        self.is_ready = True
        print("✓ Bug classifier trained and saved")

    def classify(self, bug_description: str) -> dict:
        """
        Classify a bug description and return severity + confidence.
        Returns: { severity, confidence, label_probs }
        """
        if not self.is_ready:
            return {"severity": "minor", "confidence": 0.0, "label_probs": {}}

        text  = bug_description.lower().strip()
        proba = self.model.predict_proba([text])[0]
        classes = self.model.classes_

        label_probs = {c: round(float(p), 3) for c, p in zip(classes, proba)}
        best_idx    = int(np.argmax(proba))
        severity    = classes[best_idx]
        confidence  = round(float(proba[best_idx]) * 100, 1)

        return {
            "severity":    severity,
            "confidence":  confidence,
            "label_probs": label_probs,
        }

    def classify_batch(self, descriptions: list) -> list:
        """Classify multiple bugs at once."""
        return [self.classify(d) for d in descriptions]


# Singleton — one model instance for the whole app
_classifier = None

def get_classifier() -> BugSeverityClassifier:
    global _classifier
    if _classifier is None:
        _classifier = BugSeverityClassifier()
    return _classifier