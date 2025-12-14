from typing import Dict, Tuple
import pandas as pd
import joblib
from pathlib import Path

# ================= PATH SETUP =================
BASE_DIR = Path(__file__).resolve().parents[2]   # bangalore_traffic_demo
MODEL_DIR = BASE_DIR / "models"

# ================= LOAD ARTIFACTS =================
rf_model = joblib.load(MODEL_DIR / "rf_tuned_quick.joblib")
tti_model = joblib.load(MODEL_DIR / "volume_to_tti.joblib")
encoders = joblib.load(MODEL_DIR / "encoders.joblib")

print("[SUCCESS] ML MODELS LOADED SUCCESSFULLY")

# ================= TRAINING CONFIG =================
CAT_COLS = [
    "Area Name",
    "Road/Intersection Name",
    "Weather Conditions",
    "Roadwork and Construction Activity",
]

FEATURE_ORDER = [
    "Hour",
    "day_of_week",
    "Area Name_enc",
    "Road/Intersection Name_enc",
    "Weather Conditions_enc",
    "Roadwork and Construction Activity_enc",
    "oof_congestion",
    "hist_vol_area_hour",
]

# Defaults used during training
DEFAULT_OOF_CONGESTION = 0.55
DEFAULT_HIST_VOL = 35000


# ================= MAIN PREDICTION FUNCTION =================
def predict_traffic(data: Dict) -> Tuple[float, float]:
    """
    Production-grade inference adapter.
    Converts minimal API input → model-ready feature vector.
    """

    # -------- Validate input --------
    required = ["area_name", "road_name", "hour", "weather", "roadwork"]
    for k in required:
        if k not in data:
            raise ValueError(f"Missing required field: {k}")

    # -------- Map API → training schema --------
    base = {
        "Area Name": str(data["area_name"]),
        "Road/Intersection Name": str(data["road_name"]),
        "Weather Conditions": str(data["weather"]),
        "Roadwork and Construction Activity": str(data["roadwork"]),
        "Hour": int(data["hour"]),
        "day_of_week": int(data.get("day_of_week", 0)),
    }

    df = pd.DataFrame([base])

    # -------- Encode categoricals --------
    try:
        encoded = encoders.transform(df[CAT_COLS])
        enc_df = pd.DataFrame(
            encoded,
            columns=[c + "_enc" for c in CAT_COLS],
            index=df.index,
        )
    except Exception as e:
        print(f"[ERROR] Encoder Error: {e}")
        print(f"   Attempted to encode: {df[CAT_COLS].to_dict()}")
        # If encoding fails (unknown location), use default encoding (all zeros)
        print("   Using default encoding (unknown location)")
        enc_df = pd.DataFrame(
            [[0.0] * len(CAT_COLS)],
            columns=[c + "_enc" for c in CAT_COLS],
            index=df.index,
        )

    # -------- Build final feature vector --------
    X = pd.DataFrame(index=df.index)
    X["Hour"] = df["Hour"]
    X["day_of_week"] = df["day_of_week"]

    X = pd.concat([X, enc_df], axis=1)

    # Add missing training features
    X["oof_congestion"] = DEFAULT_OOF_CONGESTION
    X["hist_vol_area_hour"] = DEFAULT_HIST_VOL

    # Enforce exact feature order
    X = X[FEATURE_ORDER]

    # -------- Inference --------
    try:
        volume = float(rf_model.predict(X)[0])
        tti = float(tti_model.predict([[volume]])[0])
        
        # Debug logging
        print(f"[ML MODEL] Prediction:")
        print(f"   Input: Area={data['area_name']}, Road={data['road_name']}, Hour={data['hour']}")
        print(f"   Predicted Volume: {volume:.2f}")
        print(f"   Predicted TTI: {tti:.4f}")
        
        # Validate TTI is reasonable (should be between 1.0 and 3.0 typically)
        if tti < 1.0:
            print(f"[WARNING] TTI {tti:.4f} is less than 1.0, clamping to 1.0")
            tti = 1.0
        elif tti > 5.0:
            print(f"[WARNING] TTI {tti:.4f} is very high, clamping to 3.0")
            tti = 3.0
        
        return volume, tti
    except Exception as e:
        print(f"[ERROR] ML Model Error: {e}")
        print(f"   Feature vector shape: {X.shape}")
        print(f"   Feature columns: {list(X.columns)}")
        raise
