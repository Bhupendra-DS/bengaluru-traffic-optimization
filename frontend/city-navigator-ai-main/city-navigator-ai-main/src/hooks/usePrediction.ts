import { useState } from "react"
import { getPrediction, getBaseTravelTime, PredictionResponse } from "@/lib/api"

export function usePrediction() {
  const [data, setData] = useState<PredictionResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const predict = async (
    start_location: string,
    destination: string,
    class_time: string,
    vehicle_mode: string = "driving"
  ) => {
    try {
      setLoading(true)
      setError(null)

      // CRITICAL: Get Google Maps base travel time to align UI with Google Maps ETA
      // This ensures UI time matches Google Maps, adjusted by ML TTI
      const baseTimeMin = await getBaseTravelTime(
        start_location,
        destination,
        vehicle_mode
      )

      // Send request with base_time_min if available
      // Backend will use its own Google Maps API if frontend doesn't provide it
      const result = await getPrediction({
        start_location,
        destination,
        class_time,
        vehicle_mode,
        base_time_min: baseTimeMin ?? undefined, // Send Google Maps time if available
      })

      setData(result)
    } catch (err) {
      console.error("Prediction error:", err)
      const errorMessage = err instanceof Error ? err.message : "Prediction failed. Please try again."
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return {
    data,
    loading,
    error,
    predict,
  }
}
