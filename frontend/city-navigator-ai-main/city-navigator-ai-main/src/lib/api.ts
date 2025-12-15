// src/lib/api.ts

export interface PredictionRequest {
    start_location: string
    destination: string
    class_time: string
    vehicle_mode?: string  // "driving", "two_wheeler", "transit"
    base_time_min?: number  // Base travel time from Google Maps (in minutes)
  }
  
  export interface PredictionResponse {
    predicted_volume: number
    travel_time_index: number
    estimated_travel_time_min: number
    delay_minutes: number
    recommended_departure_time: string
    confidence_score: number  // Prediction confidence (0-100)
    explanation_factors: string[]  // Explainable AI factors
    late_risk_percent: number
    late_risk_level: string
    weather?: string
    road_condition?: string
    congestion_level?: string
  }
  
  const API_BASE_URL = "http://127.0.0.1:8000"
  
  /**
   * Get base travel time from Google Maps Distance Matrix API
   * Returns base travel time in minutes, or null if API call fails
   * CRITICAL: This must be called to align UI time with Google Maps ETA
   */
  export async function getBaseTravelTime(
    startLocation: string,
    destination: string,
    vehicleMode: string = "driving"
  ): Promise<number | null> {
    const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    
    // If no API key in frontend, backend will try its own API key
    if (!googleApiKey) {
      console.log("[Google Maps] Frontend API key not found. Backend will use its API key.");
      return null;
    }

    try {
      // Map vehicle modes to Google Maps API modes
      const googleModeMap: Record<string, string> = {
        driving: "driving",
        two_wheeler: "driving", // Google Maps doesn't have bike mode, use driving
        transit: "transit"
      };
      const googleMode = googleModeMap[vehicleMode] || "driving";

      const url = "https://maps.googleapis.com/maps/api/distancematrix/json";
      const params = new URLSearchParams({
        origins: `${startLocation}, Bengaluru, India`,
        destinations: `${destination}, Bengaluru, India`,
        mode: googleMode,
        key: googleApiKey,
      });

      console.log(`[Google Maps] Fetching base time for ${startLocation} → ${destination}`);
      
      const response = await fetch(`${url}?${params.toString()}`, {
        method: "GET",
      });

      if (!response.ok) {
        console.warn(`[Google Maps] HTTP Error: ${response.status}. Backend will calculate.`);
        return null;
      }

      const data = await response.json();
      
      if (data.status === "OK" && data.rows && data.rows[0]?.elements?.[0]) {
        const element = data.rows[0].elements[0];
        
        if (element.status === "OK" && element.duration) {
          // Convert seconds to minutes
          const baseTimeMin = element.duration.value / 60;
          console.log(`[Google Maps] ✅ Base time: ${baseTimeMin.toFixed(2)} min`);
          return baseTimeMin;
        } else {
          console.warn(`[Google Maps] Element error: ${element.status}. Backend will calculate.`);
          return null;
        }
      } else {
        console.warn(`[Google Maps] API error: ${data.status}. Backend will calculate.`);
        if (data.error_message) {
          console.warn(`   Error: ${data.error_message}`);
        }
        return null;
      }
    } catch (err) {
      console.warn("[Google Maps] Exception:", err, "- Backend will calculate base time.");
      return null;
    }
  }
  
  export async function getPrediction(
    payload: PredictionRequest
  ): Promise<PredictionResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        const errorMessage = errorData.detail || `Server error: ${res.status} ${res.statusText}`
        throw new Error(errorMessage)
      }

      return res.json()
    } catch (err) {
      if (err instanceof TypeError && err.message.includes("fetch")) {
        throw new Error("Cannot connect to backend server. Make sure it's running on http://127.0.0.1:8000")
      }
      throw err
    }
  }
  
