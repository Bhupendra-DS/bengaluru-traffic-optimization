# make_hist_map.py
import pandas as pd, os
df = pd.read_csv("Banglore_traffic_Dataset.csv", parse_dates=["Date"])
df["Hour"] = df["Hour"] if "Hour" in df.columns else pd.to_datetime(df.get("Time", "08:00"), errors="coerce").dt.hour.fillna(8).astype(int)
group = df.groupby(["Area Name", "Hour"])["Traffic Volume"].mean().reset_index().rename(columns={"Traffic Volume":"mean_volume"})
os.makedirs("artifacts", exist_ok=True)
group.to_csv("artifacts/hist_vol_area_hour.csv", index=False)
print("Saved artifacts/hist_vol_area_hour.csv with", len(group), "rows")
