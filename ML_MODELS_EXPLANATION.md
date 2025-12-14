# Machine Learning Models in Bangalore Traffic Prediction System

## Overview

The system uses **two machine learning models** working together to predict traffic conditions and calculate travel times. These models were trained on historical traffic data from Bangalore.

---

## Model 1: Random Forest (RF) Model - Traffic Volume Predictor

**File:** `models/rf_tuned_quick.joblib`

### Responsibility
Predicts the **expected traffic volume** (number of vehicles) for a given route at a specific time.

### How It Works

1. **Input Features:**
   - **Area Name** (e.g., "Koramangala", "Whitefield") - Encoded as categorical
   - **Road/Intersection Name** (e.g., "RV College of Engineering") - Encoded as categorical
   - **Hour** (0-23) - The hour of day when you plan to travel
   - **Weather Conditions** (e.g., "Clear", "Rain") - Encoded as categorical
   - **Roadwork Activity** (e.g., "No", "Yes") - Encoded as categorical
   - **Day of Week** (0-6, where 0=Monday)
   - **Historical Volume** (default: 35,000) - Average traffic volume for that area/hour
   - **Congestion Level** (default: 0.55) - Out-of-fold congestion estimate

2. **Processing:**
   - Categorical features (Area, Road, Weather, Roadwork) are encoded using **Label Encoders**
   - If a location is unknown (not in training data), it uses default encoding (all zeros)
   - Features are combined into a feature vector matching the training format
   - The Random Forest model predicts a traffic volume number (e.g., 35,000 vehicles)

3. **Output:**
   - A single number representing predicted traffic volume
   - Example: 35,000 vehicles on the route

### Why Random Forest?
- Handles non-linear relationships between features
- Works well with categorical data (locations, weather)
- Robust to outliers
- Can capture complex patterns (e.g., "Koramangala at 8 AM on weekdays = high traffic")

---

## Model 2: Volume-to-TTI Converter

**File:** `models/volume_to_tti.joblib`

### Responsibility
Converts predicted **traffic volume** into a **Travel Time Index (TTI)**.

### How It Works

1. **Input:**
   - Traffic volume from Model 1 (e.g., 35,000 vehicles)

2. **Processing:**
   - Takes the volume number
   - Applies a trained mapping function (likely a regression model)
   - Converts volume → TTI (Travel Time Index)

3. **Output:**
   - Travel Time Index (TTI) - a multiplier that shows how much slower traffic is
   - **TTI = 1.0** → Normal speed (no traffic)
   - **TTI = 1.5** → 50% slower (moderate traffic)
   - **TTI = 2.0** → 100% slower (heavy traffic)
   - **TTI = 3.0+** → Very heavy traffic

### Why Separate Model?
- Volume and travel time have a non-linear relationship
- Allows fine-tuning the volume→time conversion independently
- Can be updated with new data without retraining the volume predictor

---

## Complete Prediction Pipeline

### Step-by-Step Flow:

```
User Input
  ↓
[Area: Koramangala, Destination: RVCE, Time: 7:30 AM]
  ↓
Feature Engineering
  ↓
[Area_enc, Road_enc, Hour=7, Weather="Clear", Roadwork="No"]
  ↓
Random Forest Model (Model 1)
  ↓
[Predicted Volume: 38,000 vehicles]
  ↓
Volume-to-TTI Converter (Model 2)
  ↓
[TTI: 1.35]
  ↓
Calculate Travel Time
  ↓
[Base Time: 18 min × TTI 1.35 = 24.3 min]
  ↓
Calculate Leave Time
  ↓
[Class: 7:30 AM - 24.3 min - 5 min - 10 min = Leave by 6:51 AM]
```

---

## Model Training Details

### Training Data Source
- Historical traffic data from Bangalore
- Kaggle dataset with traffic volume and travel time records
- Includes: location, time, weather, road conditions, actual traffic volumes

### Feature Engineering
- **Categorical Encoding:** Locations, weather, roadwork converted to numerical features
- **Temporal Features:** Hour of day, day of week extracted
- **Historical Features:** Average volume for area/hour combinations

### Model Validation
- Models were tuned and validated on test data
- Default values used for unknown locations/conditions
- TTI values clamped to reasonable range (1.0 to 3.0)

---

## Model Limitations & Handling

### Unknown Locations
- If a location isn't in training data:
  - Encoder returns all zeros (default encoding)
  - Model uses default historical volume (35,000)
  - May result in generic predictions

### Edge Cases
- **TTI < 1.0:** Clamped to 1.0 (can't be faster than free-flow)
- **TTI > 5.0:** Clamped to 3.0 (prevents unrealistic predictions)
- **Missing Features:** Uses default values from training

---

## Integration with Google Maps

The ML models work **together** with Google Maps:

1. **Google Maps** provides base travel time (free-flow conditions)
2. **ML Models** predict traffic multiplier (TTI)
3. **Final Calculation:** Base Time × TTI = Estimated Travel Time with Traffic

**Example:**
- Google Maps: 18 minutes (base time, no traffic)
- ML Model: TTI = 1.35 (35% slower due to traffic)
- Result: 18 × 1.35 = 24.3 minutes

---

## Model Files Location

```
bangalore_traffic_demo/
  └── models/
      ├── rf_tuned_quick.joblib      # Random Forest model
      ├── volume_to_tti.joblib       # Volume-to-TTI converter
      └── encoders.joblib            # Label encoders for categorical features
```

---

## Summary

**Model 1 (RF):** "How many vehicles will be on the road?"
**Model 2 (TTI):** "How much will that slow down travel?"
**Combined:** Accurate traffic-aware travel time predictions

The system combines:
- ✅ Historical patterns (ML models)
- ✅ Real-time routes (Google Maps)
- ✅ Traffic predictions (TTI)
- ✅ Safety buffers (5 min + 10 min)

Result: Smart, data-driven commute planning for Bangalore students!

