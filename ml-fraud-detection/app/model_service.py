import joblib
import pandas as pd
import numpy as np
from pathlib import Path

MODELS_DIR = Path(__file__).parent.parent / "models"
DATA_DIR = Path(__file__).parent.parent / "data" / "processed"

# Change this one line to swap which trained model is live — chosen on Day 33
# based on highest PR-AUC. Keeping this as a single named constant (not
# scattered logic) makes it trivial to A/B a different model later without
# touching the API contract at all.
ACTIVE_MODEL_FILE = "xgboost.pkl"  # replace with whichever won on Day 33
MODEL_VERSION = f"ml-{ACTIVE_MODEL_FILE.replace('.pkl', '')}-v1"

_model = joblib.load(MODELS_DIR / ACTIVE_MODEL_FILE)

# Only Logistic Regression needs the scaler; tree models score on raw features.
_needs_scaling = ACTIVE_MODEL_FILE == "logistic_regression.pkl"
_scaler = joblib.load(DATA_DIR / "scaler.pkl") if _needs_scaling else None

FEATURE_COLUMNS = [
    "amount", "amount_ratio", "new_beneficiary", "device_changed",
    "location_changed", "failed_login_count", "transaction_velocity",
    "combined_risk_flags",
]


def build_features(request) -> pd.DataFrame:
    """Reconstructs the exact same feature set used in training (Day 31)
    from the raw request fields the Java service sends."""
    amount_ratio = (
        request.amount / request.averageUserAmount
        if request.averageUserAmount > 0
        else 1.0
    )
    combined_risk_flags = int(request.newBeneficiary) + int(request.deviceChanged) + int(request.locationChanged)

    row = {
        "amount": request.amount,
        "amount_ratio": amount_ratio,
        "new_beneficiary": int(request.newBeneficiary),
        "device_changed": int(request.deviceChanged),
        "location_changed": int(request.locationChanged),
        "failed_login_count": request.failedLoginCount,
        "transaction_velocity": request.transactionVelocity,
        "combined_risk_flags": combined_risk_flags,
    }
    df = pd.DataFrame([row])[FEATURE_COLUMNS]

    if _needs_scaling:
        df = pd.DataFrame(_scaler.transform(df), columns=FEATURE_COLUMNS)

    return df


def classify(score: int) -> str:
    """Identical thresholds to fraud-service's own classify() method (Day 10),
    so risk-level meaning stays consistent regardless of which engine — rule-based
    or ML — produced the underlying score."""
    if score <= 30:
        return "LOW"
    if score <= 60:
        return "MEDIUM"
    if score <= 80:
        return "HIGH"
    return "CRITICAL"


def generate_reasons(request, score: int) -> list[str]:
    """
    The model itself doesn't produce human-readable reasons the way the rule
    engine naturally does — a probability score alone isn't explainable to a
    customer or fraud analyst. So we reconstruct plausible reasons from the
    same signals the model was trained on, similar in spirit to fraud-service's
    rule-based reasons, but framed honestly as ML-driven rather than
    rule-triggered.
    """
    reasons = []
    ratio = request.amount / request.averageUserAmount if request.averageUserAmount > 0 else None
    if ratio is not None and ratio >= 3:
        reasons.append(f"Amount is {ratio:.1f}x higher than user's average transaction")
    if request.newBeneficiary:
        reasons.append("Payment to a new/unverified beneficiary")
    if request.deviceChanged:
        reasons.append("Transaction initiated from a new device")
    if request.locationChanged:
        reasons.append("Transaction location differs from usual pattern")
    if request.failedLoginCount >= 2:
        reasons.append(f"Recent failed login attempts detected ({request.failedLoginCount})")
    if request.transactionVelocity >= 5:
        reasons.append(f"Elevated transaction velocity ({request.transactionVelocity} recent transactions)")
    if not reasons:
        reasons.append("No significant risk indicators detected")
    reasons.append(f"ML model confidence: {score}/100")
    return reasons


def score_transaction(request) -> dict:
    features = build_features(request)
    fraud_probability = _model.predict_proba(features)[0][1]
    score = int(round(fraud_probability * 100))
    risk_level = classify(score)
    reasons = generate_reasons(request, score)

    return {
        "score": score,
        "riskLevel": risk_level,
        "reasons": reasons,
        "modelVersion": MODEL_VERSION,
    }