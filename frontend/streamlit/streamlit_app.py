# streamlit_app.py
"""
Streamlit demo - Bengaluru Traffic Predictor + Student Commute
Behavior:
- Dropdowns always show unique Area and Road names from dataset (no manual typing).
- Road dropdown filters by selected area; user can optionally toggle to show ALL roads.
- Prefers FastAPI backend, falls back to local RF model.
- Shows historical metrics, predictions, recommended leave time, and Google Maps navigation link.
"""

import streamlit as st
import os
import glob
import pandas as pd
import joblib
import numpy as np
import matplotlib.pyplot as plt
import datetime
from io import BytesIO
import requests
from functools import lru_cache

# ------------------------
# Config & artifact paths
# ------------------------
MODEL_PATH = "artifacts/rf_tuned_quick.joblib"
ENC_PATH = "artifacts/encoders.joblib"
STUDENTS_CSV = "artifacts/students_sample.csv"
PRED_CSV = "artifacts/student_commute_predictions.csv"
V2TTI_PATH = "artifacts/volume_to_tti.joblib"
API_URL = "http://127.0.0.1:8000/api/v1/predict"

st.set_page_config(page_title="Bengaluru Traffic & Student Commute", layout="wide")
st.title("Bengaluru Traffic Predictor + Student Commute Delay")
st.markdown("Demo: Predict traffic volume and recommend leave time for students. Built for academic submission.")

# ------------------------
# Safe artifact loaders
# ------------------------
def safe_load(path, default=None):
    try:
        return joblib.load(path)
    except Exception:
        return default

rf = safe_load(MODEL_PATH, None)
encoders = safe_load(ENC_PATH, {})
vol_to_tti = safe_load(V2TTI_PATH, None)

# ------------------------
# API + local prediction helpers
# ------------------------
@lru_cache(maxsize=256)
def call_predict_api_cached(area, road, hour, dow, normal_tt, weather="Clear", roadwork="No", buffer_min=5):
    payload = {
        "area_name": area,
        "road_name": road,
        "hour": int(hour),
        "day_of_week": int(dow) if dow is not None else 0,
        "normal_travel_time_min": float(normal_tt),
        "weather_conditions": weather,
        "roadwork": roadwork,
        "buffer_min": buffer_min
    }
    try:
        r = requests.post(API_URL, json=payload, timeout=6)
        r.raise_for_status()
        return r.json()
    except Exception:
        return None

def predict_local_rf(df_input):
    if rf is None:
        return None
    try:
        return float(rf.predict(df_input)[0])
    except Exception:
        return None

def volume_to_tti_map(pred_vol):
    try:
        if vol_to_tti is not None:
            return float(vol_to_tti.predict(np.array(pred_vol).reshape(-1,1))[0])
    except Exception:
        pass
    return 1.0 + (pred_vol / 100000.0) * 2.0

# ------------------------
# CSV discovery, load & cleaning
# ------------------------
def find_traffic_csv():
    candidates = glob.glob("**/*traffic*.csv", recursive=True) + glob.glob("**/*Bangla*csv", recursive=True)
    candidates = [c for c in candidates if "student" not in c.lower()]
    return candidates

def load_and_clean_csv():
    files = find_traffic_csv()
    for f in files:
        try:
            df = pd.read_csv(f)
            if "Area Name" in df.columns and "Road/Intersection Name" in df.columns:
                # normalize string columns: strip whitespace
                for col in ["Area Name", "Road/Intersection Name", "Weather Conditions", "Roadwork and Construction Activity"]:
                    if col in df.columns:
                        df[col] = df[col].astype(str).fillna("").apply(lambda x: " ".join(x.strip().split()))
                # convert Hour if present
                if "Hour" in df.columns:
                    try:
                        df["Hour"] = pd.to_numeric(df["Hour"], errors="coerce").astype('Int64')
                    except Exception:
                        pass
                st.session_state["_traffic_csv_path"] = f
                return df
        except Exception:
            continue
    return None

traffic_df = load_and_clean_csv()
if traffic_df is None:
    st.info("Traffic CSV not found. Please place a CSV filename containing 'traffic' (or 'Bangla') in the project directory and reload.")
else:
    st.write(f"Loaded traffic file: `{st.session_state.get('_traffic_csv_path')}` — rows: {len(traffic_df)}")
    # show small sample to confirm
    try:
        sample = traffic_df[['Area Name','Road/Intersection Name']].drop_duplicates().head(10)
        st.dataframe(sample)
    except Exception:
        pass

# ------------------------
# Functions to return unique lists (no manual typing)
# ------------------------
def all_areas(df):
    if df is None:
        return ["Indiranagar","Koramangala","Marathahalli","Hebbal","Jayanagar","Yeshwanthpur"]
    areas = df["Area Name"].dropna().unique().tolist()
    areas = [a for a in areas if str(a).strip() != ""]
    return sorted(list(set(areas)))

def roads_for_area(df, area):
    if df is None:
        return ["100 Feet Road","Outer Ring Road","Silk Board","Marathahalli Bridge","CMH Road"]
    subset = df.loc[df["Area Name"].astype(str).str.strip() == str(area).strip(), "Road/Intersection Name"].dropna().unique().tolist()
    if len(subset) == 0:
        # fallback to full road list if area has no rows
        subset = df["Road/Intersection Name"].dropna().unique().tolist()
    subset = [r for r in subset if str(r).strip() != ""]
    return sorted(list(set(subset)))

def all_roads(df):
    if df is None:
        return ["100 Feet Road","Outer Ring Road","Silk Board","Marathahalli Bridge","CMH Road"]
    roads = df["Road/Intersection Name"].dropna().unique().tolist()
    roads = [r for r in roads if str(r).strip() != ""]
    return sorted(list(set(roads)))

def historical_metrics(df, area, road, hour=None):
    if df is None:
        return {
            "Average Speed": 40.0,
            "Congestion Level": 50.0,
            "Road Capacity Utilization": 60.0,
            "Incident Reports": 0.0,
            "samples": 0
        }
    cond_area = df["Area Name"].astype(str).str.strip() == str(area).strip()
    cond_road = df["Road/Intersection Name"].astype(str).str.strip() == str(road).strip()
    filt = cond_area & cond_road
    if hour is not None and "Hour" in df.columns:
        filt_hour = filt & (df["Hour"] == hour)
        dfsub = df.loc[filt_hour]
        if len(dfsub) == 0:
            dfsub = df.loc[filt]
    else:
        dfsub = df.loc[filt]
    if len(dfsub) == 0:
        dfsub = df.loc[df["Area Name"].astype(str).str.strip() == str(area).strip()]
    if len(dfsub) == 0:
        return {
            "Average Speed": 40.0,
            "Congestion Level": 50.0,
            "Road Capacity Utilization": 60.0,
            "Incident Reports": 0.0,
            "samples": 0
        }
    out = {}
    out["Average Speed"] = float(dfsub["Average Speed"].mean()) if "Average Speed" in dfsub.columns else 40.0
    out["Congestion Level"] = float(dfsub["Congestion Level"].mean()) if "Congestion Level" in dfsub.columns else 50.0
    out["Road Capacity Utilization"] = float(dfsub["Road Capacity Utilization"].mean()) if "Road Capacity Utilization" in dfsub.columns else 60.0
    out["Incident Reports"] = float(dfsub["Incident Reports"].mean()) if "Incident Reports" in dfsub.columns else 0.0
    out["samples"] = len(dfsub)
    return out

# ------------------------
# UI layout: left selects, right results
# ------------------------
left, right = st.columns([1, 2])

with left:
    st.subheader("Select input (choose from dataset values)")
    areas_list = all_areas(traffic_df)
    origin_area = st.selectbox("Home Area", options=areas_list, index=areas_list.index("Indiranagar") if "Indiranagar" in areas_list else 0)
    # by default show area-specific roads
    show_all_roads = st.checkbox("Show ALL roads (ignore area filter)", value=False, help="Toggle to select any road from dataset regardless of selected area.")
    if show_all_roads:
        origin_roads_list = all_roads(traffic_df)
    else:
        origin_roads_list = roads_for_area(traffic_df, origin_area)
    origin_road = st.selectbox("Road / Intersection (origin)", options=origin_roads_list, index=0)

    st.markdown("**Destination**")
    dest_area = st.selectbox("Destination area", options=areas_list, index=areas_list.index("Koramangala") if "Koramangala" in areas_list else 0, key="dest_area")
    # destination roads behave similarly
    show_all_roads_dest = st.checkbox("Show ALL destination roads", value=False, help="Show every road in dataset for destination.")
    if show_all_roads_dest:
        dest_roads_list = all_roads(traffic_df)
    else:
        dest_roads_list = roads_for_area(traffic_df, dest_area)
    dest_road = st.selectbox("Destination road / intersection", options=dest_roads_list, index=0)

    hour = st.slider("Hour of day (departure)", 6, 20, 8)
    normal_tt = st.number_input("Normal travel time (min) — optional override", min_value=5, max_value=180, value=30)
    class_time = st.time_input("Class start time", value=pd.to_datetime("08:30").time())
    st.markdown("---")
    st.markdown("Tip: Dropdowns list every unique name from the dataset. If a value you expect isn't present, check the dataset or run a normalization step.")

with right:
    st.subheader("Historical metrics (origin)")
    hist = historical_metrics(traffic_df, origin_area, origin_road, hour)
    st.metric("Samples used (historical)", hist["samples"])
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Avg speed (km/h)", f"{hist['Average Speed']:.1f}")
    c2.metric("Congestion (%)", f"{hist['Congestion Level']:.1f}")
    c3.metric("Capacity util (%)", f"{hist['Road Capacity Utilization']:.1f}")
    c4.metric("Avg incident reports", f"{hist['Incident Reports']:.1f}")

    st.markdown("---")
    st.subheader("Prediction & Recommendation")

    # attempt API then fallback to local
    with st.spinner("Requesting prediction..."):
        dow = datetime.datetime.today().weekday()
        api_resp = call_predict_api_cached(origin_area, origin_road, hour, dow, normal_tt, weather="Clear", roadwork="No", buffer_min=5)

    if api_resp is not None:
        source = "API"
        pred_vol = float(api_resp.get("predicted_volume", 0.0))
        pred_tti = float(api_resp.get("predicted_tti", 1.0))
        pred_travel = float(api_resp.get("predicted_travel_time_min", normal_tt * pred_tti))
        pred_delay = float(api_resp.get("predicted_delay_min", pred_travel - normal_tt))
        st.success("Predicted using backend API (fast).")
    else:
        source = "Local"
        if rf is None:
            st.error("No backend API available and no local RF model found. Place your model in artifacts/ or start the FastAPI server.")
            pred_vol = None
            pred_tti = None
            pred_travel = None
            pred_delay = None
        else:
            feat = {
                "Hour": hour,
                "Area Name": origin_area,
                "Road/Intersection Name": origin_road,
                "Average Speed": hist["Average Speed"],
                "Travel Time Index": 1.0,
                "Congestion Level": hist["Congestion Level"],
                "Road Capacity Utilization": hist["Road Capacity Utilization"],
                "Incident Reports": hist["Incident Reports"],
                "Weather Conditions": "Clear",
                "Roadwork and Construction Activity": "No"
            }
            order = ['Hour','Area Name','Road/Intersection Name','Average Speed','Travel Time Index',
                     'Congestion Level','Road Capacity Utilization','Incident Reports','Weather Conditions',
                     'Roadwork and Construction Activity']
            df_in = pd.DataFrame([feat])
            for c in order:
                if c not in df_in.columns:
                    df_in[c] = 0
            df_in = df_in[order]
            pred_vol = predict_local_rf(df_in)
            if pred_vol is None:
                st.error("Local model prediction failed.")
                pred_tti = None
                pred_travel = None
                pred_delay = None
            else:
                pred_tti = volume_to_tti_map(pred_vol)
                pred_travel = normal_tt * pred_tti
                pred_delay = pred_travel - normal_tt
                st.success("Predicted using local RF fallback.")

    # show results & chart
    if pred_vol is not None:
        st.markdown(f"**Prediction source:** {source}")
        a, b, c = st.columns(3)
        a.metric("Predicted traffic volume", f"{int(pred_vol):,}")
        b.metric("Predicted travel time (min)", f"{pred_travel:.1f}")
        c.metric("Predicted delay (min)", f"{pred_delay:.1f}")

        # compute leave time
        try:
            if isinstance(class_time, str):
                class_dt = datetime.datetime.combine(datetime.date.today(), datetime.datetime.strptime(class_time, "%H:%M").time())
            else:
                class_dt = datetime.datetime.combine(datetime.date.today(), class_time)
            buffer_min = 5
            leave_dt = class_dt - datetime.timedelta(minutes=(pred_travel + buffer_min))
            leave_str = leave_dt.strftime("%H:%M")
            st.success(f"Recommended leave time: **{leave_str}** (includes {buffer_min} min buffer)")
        except Exception:
            st.info("Provide class time properly to compute leave time.")

        baseline = max(10000, normal_tt*800)
        fig, ax = plt.subplots(figsize=(6,2.6))
        ax.bar(["Baseline","Predicted"], [baseline, pred_vol], color=['#8bd3c7', '#ff7f50'])
        ax.set_ylabel("Traffic Volume")
        ax.set_title("Predicted vs Baseline (demo)")
        st.pyplot(fig)

        # Google Maps navigation link (uses Google to pick the best route)
        origin = f"{origin_area} {origin_road}"
        destination = f"{dest_area} {dest_road}"
        q_origin = requests.utils.quote(origin)
        q_dest = requests.utils.quote(destination)
        gmaps_url = f"https://www.google.com/maps/dir/?api=1&origin={q_origin}&destination={q_dest}&travelmode=driving&dir_action=navigate"
        st.markdown(f"[Open recommended route in Google Maps (start navigation)]({gmaps_url})")

        with st.expander("Detailed diagnostics & historical metrics"):
            info = {
                "origin_area": origin_area,
                "origin_road": origin_road,
                "destination_area": dest_area,
                "destination_road": dest_road,
                "hour": hour,
                "historical_origin_metrics": hist,
                "predicted_volume": pred_vol,
                "predicted_tti": pred_tti,
                "predicted_travel_time_min": pred_travel,
                "predicted_delay_min": pred_delay
            }
            if api_resp:
                info["api_response_sample"] = api_resp
            st.json(info)
    else:
        st.info("No prediction available. Start the FastAPI server or place model artifact in artifacts/ and reload.")

# Footer: artifacts & CSV download
st.markdown("---")
st.subheader("Artifacts & Download")
try:
    if os.path.exists(PRED_CSV):
        dfp = pd.read_csv(PRED_CSV)
        st.write("Sample student predictions available (automated test):")
        st.dataframe(dfp.head(8))
        towrite = BytesIO()
        dfp.to_csv(towrite, index=False)
        towrite.seek(0)
        st.download_button("Download student predictions CSV", data=towrite, file_name="student_commute_predictions.csv", mime="text/csv")
    else:
        st.write("No predictions CSV found. Run the automated test generation to create student_commute_predictions.csv (or place it into artifacts/).")
except Exception as e:
    st.write("Failed to load predictions CSV:", str(e))

st.caption("Demo app. Dropdowns show all area/road names present in the dataset (no manual typing).")
