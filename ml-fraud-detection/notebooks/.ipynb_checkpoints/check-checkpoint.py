import pandas as pd
df = pd.read_csv("data/synthetic_transactions.csv")
print(df.shape)
print(df.head())
print(df["is_fraud"].value_counts(normalize=True))
print(df.groupby("is_fraud")[["amount_ratio", "new_beneficiary", "device_changed", "failed_login_count"]].mean())
exit()