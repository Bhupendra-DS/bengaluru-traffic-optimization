# retrain_save_model.py
import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split

# 1) Load CSV (update path if different)
df = pd.read_csv('artifacts/students_sample.csv')  # placeholder to ensure folder exists
# Real dataset path - replace with your actual CSV path downloaded from Kaggle
# Example earlier you used: '/kaggle/input/banglore-traffic-dataset/Banglore_traffic_Dataset.csv'
# On your local machine use the CSV you downloaded, e.g. 'Banglore_traffic_Dataset.csv'
DATA_CSV = "Banglore_traffic_Dataset.csv"  # <- change if your file has a different name

print("Loading dataset:", DATA_CSV)
df_full = pd.read_csv(DATA_CSV)

# quick preprocessing similar to what we did in notebook
# create Hour column if missing (we used mapping earlier); if already exists skip
if 'Hour' not in df_full.columns:
    # If Date column exists and contained hour info earlier we had to map — but your dataset had dates only.
    # We'll just set Hour to 8 for training convenience (or extract if Time present)
    df_full['Hour'] = 8

# Select features same as before
features = [
    'Hour',
    'Area Name',
    'Road/Intersection Name',
    'Average Speed',
    'Travel Time Index',
    'Congestion Level',
    'Road Capacity Utilization',
    'Incident Reports',
    'Weather Conditions',
    'Roadwork and Construction Activity'
]
target = 'Traffic Volume'

# keep only rows with necessary columns
use_cols = [c for c in features + [target] if c in df_full.columns]
df_model = df_full[use_cols].copy()

# simple encode categorical columns using OrdinalEncoder-like mapping (LabelEncoder equivalent)
from sklearn.preprocessing import OrdinalEncoder

cat_cols = [c for c in ['Area Name','Road/Intersection Name','Weather Conditions','Roadwork and Construction Activity'] if c in df_model.columns]
encoders = {}
for c in cat_cols:
    enc = OrdinalEncoder(handle_unknown='use_encoded_value', unknown_value=-1)
    # reshape for fit_transform
    vals = df_model[[c]].fillna("NA")
    enc.fit(vals)
    df_model[c] = enc.transform(vals).astype(int)
    encoders[c] = enc

# Fill numeric NaNs
num_cols = [c for c in features if c not in cat_cols]
df_model[num_cols] = df_model[num_cols].fillna(df_model[num_cols].mean())

# Final X, y
X = df_model[[c for c in features if c in df_model.columns]]
y = df_model[target]

# train/test split (small sample to train fast)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("Training RandomForest on", X_train.shape[0], "rows...")

rf = RandomForestRegressor(n_estimators=200, max_depth=None, n_jobs=-1, random_state=42)
rf.fit(X_train, y_train)

print("Training done. Saving model and encoders to artifacts/")

joblib.dump(rf, 'artifacts/rf_tuned_quick.joblib')
joblib.dump(encoders, 'artifacts/encoders.joblib')

print("Saved rf_tuned_quick.joblib and encoders.joblib")
# quick eval
preds = rf.predict(X_test)
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import math
print("Test RMSE:", math.sqrt(mean_squared_error(y_test, preds)))
print("Test MAE:", mean_absolute_error(y_test, preds))
print("R2:", r2_score(y_test, preds))
