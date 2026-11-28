"""
Generates a synthetic banking transaction dataset for fraud detection training.

Design principle: fraud probability is driven by the SAME risk factors used in
fraud-service's rule engine (Day 10) — amount ratio, new beneficiary, device/
location change, failed logins, transaction velocity — plus some added noise
and interaction effects that a rule-based system can't easily capture. This is
intentional: it gives the ML model something genuinely learnable that goes
beyond hand-written thresholds, while staying conceptually tied to the same
banking fraud problem the rest of the platform already models.
"""

import numpy as np
import pandas as pd
from faker import Faker
import random

fake = Faker()
np.random.seed(42)
random.seed(42)

N_SAMPLES = 20000
N_USERS = 500

def generate_user_profiles(n_users):
    """Each user has a stable 'normal' spending baseline — needed so
    'amount vs average' is a meaningful signal, not just random noise."""
    return pd.DataFrame({
        "user_id": range(1, n_users + 1),
        "avg_transaction_amount": np.random.gamma(shape=2.0, scale=1500, size=n_users) + 200,
        "base_failed_login_rate": np.random.beta(1, 20, size=n_users),  # most users rarely fail login
    })

def generate_transactions(n_samples, users):
    rows = []
    for _ in range(n_samples):
        user = users.sample(1).iloc[0]
        user_id = int(user["user_id"])
        avg_amount = user["avg_transaction_amount"]

        # Most transactions are near the user's normal amount; a minority spike high
        if np.random.rand() < 0.08:
            amount = avg_amount * np.random.uniform(4, 25)
        else:
            amount = max(50, np.random.normal(avg_amount, avg_amount * 0.35))

        new_beneficiary = np.random.rand() < 0.15
        device_changed = np.random.rand() < 0.10
        location_changed = np.random.rand() < 0.08

        failed_login_count = np.random.poisson(user["base_failed_login_rate"] * 10)
        transaction_velocity = np.random.poisson(1.5)
        if np.random.rand() < 0.05:
            transaction_velocity += np.random.randint(5, 15)  # velocity burst

        amount_ratio = amount / avg_amount if avg_amount > 0 else 1.0

        # --- Fraud probability model ---
        # Base risk from individual factors (mirrors the rule-engine's additive scoring)
        risk_score = 0.0
        risk_score += min(amount_ratio / 20, 0.35)
        risk_score += 0.15 if new_beneficiary else 0
        risk_score += 0.15 if device_changed else 0
        risk_score += 0.15 if location_changed else 0
        risk_score += min(failed_login_count * 0.03, 0.20)
        risk_score += min(transaction_velocity * 0.02, 0.20)

        # Interaction effect the rule engine can't easily express: new beneficiary
        # + device change + location change together is disproportionately riskier
        flags = sum([new_beneficiary, device_changed, location_changed])
        if flags >= 3:
            risk_score += 0.20
        elif flags == 2:
            risk_score += 0.08

        risk_score = min(risk_score, 0.97)
        is_fraud = np.random.rand() < risk_score

        rows.append({
            "user_id": user_id,
            "amount": round(amount, 2),
            "avg_user_amount": round(avg_amount, 2),
            "amount_ratio": round(amount_ratio, 3),
            "new_beneficiary": int(new_beneficiary),
            "device_changed": int(device_changed),
            "location_changed": int(location_changed),
            "failed_login_count": int(failed_login_count),
            "transaction_velocity": int(transaction_velocity),
            "hour_of_day": np.random.randint(0, 24),
            "is_fraud": int(is_fraud),
        })

    return pd.DataFrame(rows)

if __name__ == "__main__":
    users = generate_user_profiles(N_USERS)
    transactions = generate_transactions(N_SAMPLES, users)

    fraud_rate = transactions["is_fraud"].mean()
    print(f"Generated {len(transactions)} transactions")
    print(f"Fraud rate: {fraud_rate:.2%}")
    print(f"Fraud count: {transactions['is_fraud'].sum()}, Legitimate count: {(1 - transactions['is_fraud']).sum()}")

    transactions.to_csv("data/synthetic_transactions.csv", index=False)
    print("Saved to data/synthetic_transactions.csv")