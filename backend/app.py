from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from datetime import datetime, timedelta
import os
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
env_path = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(dotenv_path=env_path)

from schemas import TrafficRequest, TrafficResponse
from services.predictor import predict_traffic

app = FastAPI(title="Bengaluru Traffic Optimization API")


def get_google_maps_travel_time_with_traffic(start_location: str, destination: str, vehicle_mode: str, departure_time: datetime) -> float:
    """
    Get travel time from Google Maps API with traffic for a specific departure time.
    Returns travel time in minutes, or None if API call fails.
    """
    google_api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not google_api_key:
        return None
    
    try:
        google_mode_map = {
            "driving": "driving",
            "two_wheeler": "driving",
            "transit": "transit"
        }
        google_mode = google_mode_map.get(vehicle_mode, "driving")
        
        url = "https://maps.googleapis.com/maps/api/distancematrix/json"
        params = {
            "origins": f"{start_location}, Bengaluru, India",
            "destinations": f"{destination}, Bengaluru, India",
            "mode": google_mode,
            "departure_time": int(departure_time.timestamp()),  # Unix timestamp
            "traffic_model": "best_guess",  # Use best guess for traffic prediction
            "key": google_api_key,
        }
        
        response = requests.get(url, params=params, timeout=5)
        if response.status_code == 200:
            data = response.json()
            if data.get("status") == "OK" and data.get("rows"):
                element = data["rows"][0]["elements"][0]
                if element.get("status") == "OK":
                    # Get duration_in_traffic if available, otherwise use duration
                    duration = element.get("duration_in_traffic") or element.get("duration", {})
                    if duration:
                        travel_time_min = duration.get("value", 0) / 60
                        print(f"[GOOGLE MAPS] Travel time with traffic: {travel_time_min:.2f} min")
                        return travel_time_min
        return None
    except Exception as e:
        print(f"[ERROR] Google Maps traffic API error: {e}")
        return None


def estimate_base_travel_time(start_location: str, destination: str, vehicle_mode: str = "driving") -> float | None:
    """
    Estimate base (free-flow) travel time between locations.
    Uses Google Maps API if available, otherwise uses distance-based estimation.
    """
    # Try Google Maps Distance Matrix API if API key is available
    google_api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    print(f"[GOOGLE MAPS] API Key check: {'FOUND' if google_api_key else 'NOT FOUND'}")
    if google_api_key:
        try:
            # Map our vehicle modes to Google Maps API modes
            google_mode_map = {
                "driving": "driving",
                "two_wheeler": "driving",  # Google Maps doesn't have bike mode, use driving
                "transit": "transit"
            }
            google_mode = google_mode_map.get(vehicle_mode, "driving")
            
            url = "https://maps.googleapis.com/maps/api/distancematrix/json"
            params = {
                "origins": f"{start_location}, Bengaluru, India",
                "destinations": f"{destination}, Bengaluru, India",
                "mode": google_mode,
                # Don't use departure_time - we want base time without traffic
                # Our ML model's TTI will account for traffic
                "key": google_api_key,
            }
            response = requests.get(url, params=params, timeout=5)
            print(f"[GOOGLE MAPS] API Request Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                api_status = data.get("status")
                print(f"   API Response Status: {api_status}")
                
                if api_status == "OK" and data.get("rows"):
                    element = data["rows"][0]["elements"][0]
                    element_status = element.get("status")
                    print(f"   Element Status: {element_status}")
                    
                    if element_status == "OK":
                        # Get BASE duration (without traffic) - this is what we want
                        # We'll multiply by TTI later to account for traffic
                        duration = element.get("duration", {})
                        if duration:
                            # Convert seconds to minutes
                            base_time = duration.get("value", 0) / 60
                            distance = element.get("distance", {}).get("value", 0) / 1000  # km
                            print(f"[SUCCESS] Google Maps API: Base time = {base_time:.2f} min, Distance = {distance:.2f} km")
                            return base_time
                        else:
                            print("[WARNING] Google Maps API: No duration field found in response")
                    else:
                        print(f"[ERROR] Google Maps API Element Error: {element_status}")
                        if element_status == "ZERO_RESULTS":
                            print("   -> No route found between locations")
                        elif element_status == "NOT_FOUND":
                            print("   -> One or both locations not found")
                else:
                    print(f"[ERROR] Google Maps API Error: {api_status}")
                    if data.get("error_message"):
                        print(f"   Error Message: {data.get('error_message')}")
                    if api_status == "REQUEST_DENIED":
                        print("   -> API key is invalid or not authorized")
            else:
                print(f"[ERROR] Google Maps API HTTP Error: {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data.get('error_message', response.text[:200])}")
                except:
                    print(f"   Response: {response.text[:200]}")
        except Exception as e:
            print(f"[ERROR] Google Maps API Exception: {e}")
            import traceback
            traceback.print_exc()
    
    # Fallback: Estimate based on typical Bangalore commute distances
    print("[FALLBACK] Using fallback estimation (Google Maps API not available or failed)")
    # Average speed in free-flow conditions: ~40 km/h in city
    # Typical distances between areas in Bangalore: 5-25 km
    
    # Comprehensive route lookup table with realistic travel times
    typical_times = {
        # RV College of Engineering routes
        ("Koramangala", "RV College of Engineering"): 18,
        ("Koramangala", "RVCE Campus"): 18,
        ("Whitefield", "RV College of Engineering"): 25,
        ("Whitefield", "RVCE Campus"): 25,
        ("Electronic City", "RV College of Engineering"): 20,
        ("Electronic City", "RVCE Campus"): 20,
        ("HSR Layout", "RV College of Engineering"): 12,
        ("HSR Layout", "RVCE Campus"): 12,
        ("Marathahalli", "RV College of Engineering"): 22,
        ("Marathahalli", "RVCE Campus"): 22,
        ("Indiranagar", "RV College of Engineering"): 16,
        ("Indiranagar", "RVCE Campus"): 16,
        ("BTM Layout", "RV College of Engineering"): 15,
        ("BTM Layout", "RVCE Campus"): 15,
        ("Jayanagar", "RV College of Engineering"): 14,
        ("Jayanagar", "RVCE Campus"): 14,
        ("Yelahanka", "RV College of Engineering"): 28,
        ("Hebbal", "RV College of Engineering"): 20,
        ("Malleshwaram", "RV College of Engineering"): 18,
        ("Banashankari", "RV College of Engineering"): 16,
        
        # PES University routes
        ("Koramangala", "PES University"): 15,
        ("Whitefield", "PES University"): 23,
        ("Electronic City", "PES University"): 18,
        ("HSR Layout", "PES University"): 10,
        ("Marathahalli", "PES University"): 20,
        ("Indiranagar", "PES University"): 13,
        ("BTM Layout", "PES University"): 12,
        ("Jayanagar", "PES University"): 11,
        
        # Christ University routes
        ("Koramangala", "Christ University"): 12,
        ("Whitefield", "Christ University"): 20,
        ("HSR Layout", "Christ University"): 8,
        ("Indiranagar", "Christ University"): 10,
        
        # BMS College routes
        ("Koramangala", "BMS College of Engineering"): 16,
        ("Koramangala", "BMSCE Campus"): 16,
        ("Whitefield", "BMS College of Engineering"): 24,
        ("HSR Layout", "BMS College of Engineering"): 11,
        
        # Other universities
        ("Koramangala", "Jain University"): 14,
        ("Koramangala", "MS Ramaiah Institute"): 19,
        ("Whitefield", "MS Ramaiah Institute"): 26,
        ("HSR Layout", "DSCE Campus"): 13,
        ("HSR Layout", "NMIT Campus"): 15,
    }
    
    # Check if we have a known route (case-insensitive)
    route_key = (start_location.strip(), destination.strip())
    route_key_lower = (start_location.strip().lower(), destination.strip().lower())
    
    # Try exact match first
    if route_key in typical_times:
        print(f"[ROUTE] Using known route time: {typical_times[route_key]} min")
        return typical_times[route_key]
    
    # Try case-insensitive match
    for (start, dest), time in typical_times.items():
        if start.lower() == route_key_lower[0] and dest.lower() == route_key_lower[1]:
            print(f"[ROUTE] Using known route time (case-insensitive): {time} min")
            return time
    
    # Distance-based estimation for unknown routes
    # Calculate approximate distance based on area positions
    area_distances = {
        "Koramangala": 0, "Indiranagar": 3, "HSR Layout": 5, "BTM Layout": 4,
        "Jayanagar": 6, "Whitefield": 18, "Electronic City": 12, "Marathahalli": 15,
        "Yelahanka": 20, "Hebbal": 16, "Malleshwaram": 10, "Banashankari": 8
    }
    
    start_dist = area_distances.get(start_location.strip(), 10)
    dest_dist = area_distances.get(destination.strip(), 10)
    estimated_distance = abs(start_dist - dest_dist) + 5  # Add 5km base
    
    # Estimate time: distance / average_speed (40 km/h = 0.67 km/min)
    estimated_time = max(10, min(30, estimated_distance / 0.67))
    print(f"[ROUTE] Estimated distance: {estimated_distance:.1f} km, Time: {estimated_time:.1f} min")
    return round(estimated_time, 1)


# Add CORS middleware - must be added before routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],  # Common frontend ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "Backend is running successfully"}


@app.options("/predict")
async def options_predict():
    """Handle CORS preflight requests"""
    return Response(status_code=200)


@app.post("/predict", response_model=TrafficResponse)
def predict(request: TrafficRequest):
    try:
        # Step 1: Extract hour from class time (format: "8:00 AM" or "08:00")
        time_str = request.class_time.replace(" AM", "").replace(" PM", "").strip()
        hour = int(time_str.split(":")[0])
        # Handle PM times (12 PM = 12, 1 PM = 13, etc.)
        if "PM" in request.class_time and hour != 12:
            hour += 12
        elif "AM" in request.class_time and hour == 12:
            hour = 0

        # Step 2: BUILD CORRECT PAYLOAD FOR ML MODEL (CRITICAL FIX)
        payload = {
            "area_name": request.start_location,
            "road_name": request.destination,
            "hour": hour,
            "weather": "Clear",      # default for demo
            "roadwork": "No",        # default for demo
            "day_of_week": 0         # default
        }

        # Step 3: CALL ML PIPELINE (CORRECT PLACE)
        print(f"\n[PREDICTION] Starting prediction for:")
        print(f"   Start: {request.start_location}")
        print(f"   Destination: {request.destination}")
        print(f"   Class Time: {request.class_time} (Hour: {hour})")
        print(f"   Vehicle Mode: {getattr(request, 'vehicle_mode', 'driving')}")
        
        volume, tti = predict_traffic(payload)

        # Step 4: BUSINESS LOGIC - Use base travel time from request (Google Maps) or fallback
        vehicle_mode = getattr(request, 'vehicle_mode', 'driving')
        
        # PRIORITY: Use base_time_min from request (Google Maps) if provided
        # This ensures UI time aligns with Google Maps ETA
        if request.base_time_min is not None and request.base_time_min > 0:
            base_travel_time = request.base_time_min
            print(f"\n[CALCULATION] Travel Time Calculation:")
            print(f"   [OK] Base time (from Google Maps): {base_travel_time:.2f} min")
        else:
            # Fallback: Try backend Google Maps API first
            print(f"\n[CALCULATION] Travel Time Calculation:")
            print(f"   [WARNING] base_time_min not provided, trying backend Google Maps...")
            
            # Try to get Google Maps time from backend
            google_api_key = os.getenv("GOOGLE_MAPS_API_KEY")
            backend_base_time = None
            
            if google_api_key:
                try:
                    google_mode_map = {
                        "driving": "driving",
                        "two_wheeler": "driving",
                        "transit": "transit"
                    }
                    google_mode = google_mode_map.get(vehicle_mode, "driving")
                    
                    url = "https://maps.googleapis.com/maps/api/distancematrix/json"
                    params = {
                        "origins": f"{request.start_location}, Bengaluru, India",
                        "destinations": f"{request.destination}, Bengaluru, India",
                        "mode": google_mode,
                        "key": google_api_key,
                    }
                    response = requests.get(url, params=params, timeout=5)
                    if response.status_code == 200:
                        data = response.json()
                        if data.get("status") == "OK" and data.get("rows"):
                            element = data["rows"][0]["elements"][0]
                            if element.get("status") == "OK" and element.get("duration"):
                                backend_base_time = element.get("duration", {}).get("value", 0) / 60
                                print(f"   [OK] Base time (from backend Google Maps): {backend_base_time:.2f} min")
                except Exception as e:
                    print(f"   [ERROR] Backend Google Maps failed: {e}")
            
            # Use backend Google Maps time if available, otherwise fallback to 30 min
            if backend_base_time and backend_base_time > 0:
                base_travel_time = backend_base_time
            else:
                base_travel_time = 30.0  # Safe fallback as specified
                print(f"   [FALLBACK] Using default base time: {base_travel_time:.2f} min")
        
        print(f"   TTI (from ML model): {tti:.4f}")
        
        # For two-wheelers, reduce base time by 20% (bikes are faster in traffic)
        if vehicle_mode == "two_wheeler":
            base_travel_time = base_travel_time * 0.8
            print(f"[BIKE] Two-wheeler adjustment: Base time = {base_travel_time:.2f} min")
        
        # For transit, use a different TTI calculation (less affected by car traffic)
        if vehicle_mode == "transit":
            # Transit is less affected by car traffic, reduce TTI impact
            original_tti = tti
            tti = 1.0 + (tti - 1.0) * 0.5  # Reduce traffic impact by 50%
            print(f"[TRANSIT] Transit adjustment: TTI {original_tti:.2f} -> {tti:.2f}")
        
        # Apply TTI to get estimated time with traffic
        # CRITICAL: Always use base_time_min * TTI (Google Maps base adjusted by ML)
        # Formula: adjusted_travel_time = base_time_min * travel_time_index
        estimated_travel_time = base_travel_time * tti
        
        # Ensure TTI adjustment is realistic (clamp to ±30% if extreme)
        # This prevents UI showing 40 min when Google Maps shows 10 min
        if tti > 1.3:  # If TTI suggests >30% increase
            # Cap the adjustment to reasonable range
            max_adjustment = base_travel_time * 1.3  # Max 30% increase
            if estimated_travel_time > max_adjustment:
                print(f"   [ADJUSTMENT] TTI {tti:.2f} would cause {estimated_travel_time:.1f} min, capping to {max_adjustment:.1f} min")
                estimated_travel_time = max_adjustment
                tti = max_adjustment / base_travel_time  # Recalculate TTI for display
        
        # Formula: delay_minutes = adjusted_travel_time - base_time_min
        delay = max(0, estimated_travel_time - base_travel_time)
        
        # Determine congestion level from TTI
        if tti < 1.3:
            congestion_level = "Low"
        elif tti < 1.8:
            congestion_level = "Moderate"
        else:
            congestion_level = "High"
        
        # FEATURE 1: Calculate Prediction Confidence Score
        # Base confidence based on congestion level
        if congestion_level == "Low":
            confidence_score = 88
        elif congestion_level == "Moderate":
            confidence_score = 78
        else:  # High
            confidence_score = 65
        
        # Further reduce confidence by 5 if TTI > 1.4
        if tti > 1.4:
            confidence_score = max(50, confidence_score - 5)  # Minimum 50
        
        # FEATURE 2: Generate Explainable AI Factors
        explanation_factors = []
        
        # Check if hour is between 7-10 AM (morning peak)
        if 7 <= hour <= 10:
            explanation_factors.append("Morning peak traffic hours")
        
        # Check if traffic volume is high
        if volume > 35000:
            explanation_factors.append("High historical traffic volume")
        
        # Add congestion level explanation
        if congestion_level == "Moderate":
            explanation_factors.append("Moderate congestion detected")
        elif congestion_level == "High":
            explanation_factors.append("High congestion detected")
        
        # Check if TTI indicates significant delay
        if tti > 1.25:
            explanation_factors.append("Travel time significantly higher than free-flow")
        
        # If no factors found, add a default
        if not explanation_factors:
            explanation_factors.append("Normal traffic conditions expected")

        # NEW FEATURE: Late Arrival Risk (deterministic)
        # Base risk from congestion
        if congestion_level == "Low":
            late_risk_percent = 10
        elif congestion_level == "Moderate":
            late_risk_percent = 25
        else:
            late_risk_percent = 45

        # Adjustments
        if delay > 10:
            late_risk_percent += 15
        if tti > 1.4:
            late_risk_percent += 10

        late_risk_percent = min(90, late_risk_percent)

        if late_risk_percent <= 20:
            late_risk_level = "Low"
        elif late_risk_percent <= 40:
            late_risk_level = "Medium"
        else:
            late_risk_level = "High"
        
        print(f"\n[FINAL RESULTS]")
        print(f"   Base time: {base_travel_time:.2f} min")
        print(f"   Travel Time Index (TTI): {tti:.4f}")
        print(f"   Estimated travel time: {estimated_travel_time:.2f} min")
        print(f"   Expected delay: {delay:.2f} min")
        print(f"   Congestion level: {congestion_level}")
        print(f"   Confidence score: {confidence_score}%")
        print(f"   Explanation factors: {len(explanation_factors)} factors")
        print(f"   Late arrival risk: {late_risk_percent}% ({late_risk_level})")

        # Calculate recommended departure time based on class time
        # Formula: leave_time = class_time - (travel_time + 5 min buffer + 10 min delay buffer)
        try:
            # Parse class time (format: "7:30 AM" or "08:00")
            class_time_str = request.class_time.strip()
            time_parts = class_time_str.replace(" AM", "").replace(" PM", "").strip().split(":")
            class_hour = int(time_parts[0])
            class_minute = int(time_parts[1]) if len(time_parts) > 1 else 0
            
            # Handle AM/PM
            if "PM" in request.class_time and class_hour != 12:
                class_hour += 12
            elif "AM" in request.class_time and class_hour == 12:
                class_hour = 0
            
            # Create datetime for today with class time
            today = datetime.now().date()
            class_datetime = datetime.combine(today, datetime.min.time().replace(hour=class_hour, minute=class_minute))
            
            # Try to get Google Maps travel time with traffic for the departure time
            # We'll estimate departure time first, then refine
            estimated_departure = class_datetime - timedelta(minutes=(estimated_travel_time + 15))
            google_travel_time = get_google_maps_travel_time_with_traffic(
                request.start_location,
                request.destination,
                vehicle_mode,
                estimated_departure
            )
            
            # Use Google Maps time if available, otherwise use ML-adjusted time
            if google_travel_time and google_travel_time > 0:
                travel_time_to_use = google_travel_time
                print(f"[INFO] Using Google Maps travel time with traffic: {travel_time_to_use:.2f} min")
            else:
                travel_time_to_use = estimated_travel_time
                print(f"[INFO] Using ML-adjusted travel time: {travel_time_to_use:.2f} min")
            
            # Calculate total time needed: travel_time + 5 min buffer + 10 min delay buffer
            total_time_needed = travel_time_to_use + 5 + 10
            
            # Calculate leave time: class_time - total_time_needed
            leave_datetime = class_datetime - timedelta(minutes=total_time_needed)
            
            # Format as HH:MM
            recommended_departure_time = leave_datetime.strftime("%H:%M")
            
            print(f"\n[LEAVE TIME CALCULATION]")
            print(f"   Class time: {class_time_str} ({class_hour:02d}:{class_minute:02d})")
            print(f"   Travel time: {travel_time_to_use:.2f} min")
            print(f"   Safety buffer: 5 min")
            print(f"   Delay buffer: 10 min")
            print(f"   Total time needed: {total_time_needed:.2f} min")
            print(f"   Recommended leave time: {recommended_departure_time}")
            
        except Exception as e:
            print(f"[ERROR] Failed to calculate leave time: {e}")
            import traceback
            traceback.print_exc()
            # Fallback: use estimated travel time
            try:
                class_time_str = request.class_time.strip()
                time_parts = class_time_str.replace(" AM", "").replace(" PM", "").strip().split(":")
                class_hour = int(time_parts[0])
                class_minute = int(time_parts[1]) if len(time_parts) > 1 else 0
                if "PM" in request.class_time and class_hour != 12:
                    class_hour += 12
                elif "AM" in request.class_time and class_hour == 12:
                    class_hour = 0
                today = datetime.now().date()
                class_datetime = datetime.combine(today, datetime.min.time().replace(hour=class_hour, minute=class_minute))
                total_time_needed = estimated_travel_time + 5 + 10
                leave_datetime = class_datetime - timedelta(minutes=total_time_needed)
                recommended_departure_time = leave_datetime.strftime("%H:%M")
            except:
                recommended_departure_time = "00:00"
                print(f"   Using fallback: {recommended_departure_time}")

        # Step 5: RESPONSE
        return TrafficResponse(
            predicted_volume=round(volume, 2),
            travel_time_index=round(tti, 2),
            estimated_travel_time_min=round(estimated_travel_time, 2),
            delay_minutes=round(delay, 2),
            recommended_departure_time=recommended_departure_time,
            confidence_score=confidence_score,
            explanation_factors=explanation_factors,
            late_risk_percent=late_risk_percent,
            late_risk_level=late_risk_level
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
