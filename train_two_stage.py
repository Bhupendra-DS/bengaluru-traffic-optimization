# train_two_stage.py
import pandas as pd
import numpy as np
from sklearn.model_selection import KFold, train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OrdinalEncoder
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.linear_model import LinearRegression
import joblib
import os

# ================= CONFIG =================
DATA_PATH = "data/Banglore_traffic_Dataset.csv"
MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)

RANDOM_STATE = 42
NFOLDS = 5
# ==========================================

# ================= LOAD DATA =================
print("Loading dataset:", DATA_PATH)
df = pd.read_csv(DATA_PATH, parse_dates=["Date"])

# Time features
df["day_of_week"] = df["Date"].dt.dayofweek

if "Hour" not in df.columns:
    if "Time" in df.columns:
        df["Hour"] = pd.to_datetime(df["Time"], errors="coerce").dt.hour.fillna(8).astype(int)
    else:
        df["Hour"] = 8

# Feature columns
cat_cols = [
    "Area Name",
    "Road/Intersection Name",
    "Weather Conditions",
    "Roadwork and Construction Activity"
]

vol_target = "Traffic Volume"

df = df.dropna(subset=cat_cols + ["Hour", "day_of_week", vol_target])
print("Rows after dropna:", len(df))

# ================= ENCODERS =================
enc = OrdinalEncoder(
    handle_unknown="use_encoded_value",
    unknown_value=-1
)
enc.fit(df[cat_cols])

joblib.dump(enc, os.path.join(MODEL_DIR, "encoders.joblib"))
print("Saved encoders.joblib")

# ================= FEATURE BUILDER =================
def build_X(df_in):
    X = pd.DataFrame(index=df_in.index)
    X["Hour"] = df_in["Hour"].astype(int)
    X["day_of_week"] = df_in["day_of_week"].astype(int)

    cats = enc.transform(df_in[cat_cols])
    cat_df = pd.DataFrame(
        cats,
        columns=[c + "_enc" for c in cat_cols],
        index=df_in.index
    )

    X = pd.concat([X, cat_df], axis=1)
    return X

# ================= STAGE 1: OOF CONGESTION =================
print("Training congestion predictor (OOF)...")

y_cong = df["Congestion Level"].astype(float).values
X_all = build_X(df)

kf = KFold(n_splits=NFOLDS, shuffle=True, random_state=RANDOM_STATE)
oof_cong = np.zeros(len(df))

for fold, (tr_idx, val_idx) in enumerate(kf.split(X_all), start=1):
    X_tr, X_val = X_all.iloc[tr_idx], X_all.iloc[val_idx]
    y_tr, y_val = y_cong[tr_idx], y_cong[val_idx]

    model = RandomForestRegressor(
        n_estimators=200,
        random_state=RANDOM_STATE,
        n_jobs=-1
    )
    model.fit(X_tr, y_tr)
    oof_cong[val_idx] = model.predict(X_val)
    print(f"  Fold {fold} completed")

printmse = mean_squared_error(y_cong, oof_cong)
print("Congestion OOF RMSE:", np.sqrt(Rmse := Rmse if False else mean_squared_error(y_cong, oof_cong)))

# ================= STAGE 2: TRAFFIC VOLUME MODEL =================
print("Training traffic volume model...")

df_vol = df.copy()
df_vol["oof_congestion"] = oof_cong

X_vol = build_X(df_vol)
X_vol["oof_congestion"] = df_vol["oof_congestion"]

# Historical mean feature
X_vol["hist_vol_area_hour"] = (
    df_vol.groupby(["Area Name", "Hour"])[vol_target]
    .transform("mean")
    .fillna(df_vol[vol_target].mean())
)

y_vol = df_vol[vol_target].astype(float).values

X_tr, X_te, y_tr, y_te = train_test_split(
    X_vol, y_vol, test_size=0.2, random_state=RANDOM_STATE
)

rf_model = RandomForestRegressor(
    n_estimators=500,
    random_state=RANDOM_STATE,
    n_jobs=-1
)

rf_model.fit(X_tr, y_tr)
y_pred = rf_model.predict(X_te)

print("Volume RMSE:", np.sqrt(mean_squared_error(y_te, y_pred)))
print("Volume MAE :", mean_absolute_error(y_te, y_pred))
print("Volume R2  :", r2_score(y_te, y_pred))

# ✅ SAVE FINAL MODEL FOR BACKEND
joblib.dump(rf_model, os.path.join(MODEL_DIR, "rf_tuned_quick.joblib"))
print("Saved rf_tuned_quick.joblib")

# ================= VOLUME → TTI MODEL =================
print("Training volume → TTI model...")

v2tti = LinearRegression()
X_v2 = df[[vol_target]].values.reshape(-1, 1)
y_v2 = df["Travel Time Index"].values.reshape(-1, 1)

v2tti.fit(X_v2, y_v2)

joblib.dump(v2tti, os.path.join(MODEL_DIR, "volume_to_tti.joblib"))
print("Saved volume_to_tti.joblib")

print("\n✅ All required models saved to:", MODEL_DIR)
