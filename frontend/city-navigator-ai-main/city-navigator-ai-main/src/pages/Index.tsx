import { usePrediction } from "@/hooks/usePrediction"
import { useRef, useState } from "react";
import { Helmet } from "react-helmet";
import HeroSection from "@/components/HeroSection";
import CommutePlanner, { CommuteData } from "@/components/CommutePlanner";
import PredictionResults from "@/components/PredictionResults";
import DataScienceSection from "@/components/DataScienceSection";
import CityVisualization from "@/components/CityVisualization";
import Footer from "@/components/Footer";
import { PredictionResponse } from "@/lib/api";

/* ===============================
   EVERYTHING BELOW IS KEPT SAME
   (mock logic kept but NOT USED)
================================ */

// Simulated weather conditions
const weatherConditions = ["Clear", "Partly Cloudy", "Cloudy", "Light Rain", "Heavy Rain"];

// Simulated road conditions
const roadConditions = [
  "No major roadwork detected",
  "Minor construction on alternate route",
  "Road maintenance scheduled nearby",
  "All routes clear",
];

// Best routes based on start/destination
const generateRoute = (start: string, dest: string) => {
  const routes: Record<string, string> = {
    default: "via Outer Ring Road → Hosur Road",
    "Koramangala": "via Sony World Signal → Hosur Road",
    "Whitefield": "via ITPL Road → ORR → Hosur Road",
    "Electronic City": "via Electronics City Flyover",
    "HSR Layout": "via Silk Board → Hosur Road",
    "Marathahalli": "via ORR → Sarjapur Road",
    "Indiranagar": "via 100 Feet Road → ORR",
  };
  return routes[start] || routes.default;
};

// Mock prediction function (NOT USED)
const generatePrediction = (data: CommuteData) => {
  return new Promise<any>((resolve) => {
    setTimeout(() => {
      resolve({});
    }, 2000);
  });
};

const Index = () => {
  // ✅ REAL BACKEND DATA
  const { data, loading, error, predict } = usePrediction();
  const [formData, setFormData] = useState<CommuteData | null>(null);

  const plannerRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const scrollToPlanner = () => {
    plannerRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Transform API response to component's expected format
  const transformPredictionData = (response: PredictionResponse, commuteData: CommuteData) => {
    // Determine congestion level based on travel_time_index
    const getCongestionLevel = (travelTimeIndex: number): "Low" | "Moderate" | "High" => {
      if (travelTimeIndex < 1.3) return "Low";
      if (travelTimeIndex < 1.8) return "Moderate";
      return "High";
    };

    return {
      trafficVolume: response.predicted_volume,
      travelTimeIndex: response.travel_time_index,
      estimatedTime: response.estimated_travel_time_min,
      delay: response.delay_minutes,
      recommendedDeparture: response.recommended_departure_time,
      congestionLevel: response.congestion_level 
        ? (response.congestion_level as "Low" | "Moderate" | "High")
        : getCongestionLevel(response.travel_time_index),
      confidenceScore: response.confidence_score || 75,  // Default to 75 if not provided
      explanationFactors: response.explanation_factors || [],  // Default to empty array
      weather: response.weather || "Clear",
      roadCondition: response.road_condition || "No major roadwork detected",
      bestRoute: generateRoute(commuteData.startLocation, commuteData.destination),
      startLocation: commuteData.startLocation,
      destination: commuteData.destination,
      vehicleMode: commuteData.vehicleMode,
    };
  };

  // ✅ ONLY CHANGE: no mock prediction, only backend
  const handleSubmit = async (formData: CommuteData) => {
    try {
      setFormData(formData);
      await predict(
        formData.startLocation,
        formData.destination,
        formData.classTime,
        formData.vehicleMode
      );

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Helmet>
        <title>CommuteIQ - AI-Powered Smart Commute Assistant for Students</title>
        <meta 
          name="description" 
          content="Plan your commute with AI-powered traffic predictions. A data science project helping students in Bengaluru beat traffic congestion with machine learning." 
        />
      </Helmet>

      <main className="min-h-screen bg-background">
        <HeroSection onPlanCommute={scrollToPlanner} />
        
        <div ref={plannerRef}>
          <CommutePlanner
            onSubmit={handleSubmit}
            isProcessing={loading}
          />
        </div>

        <div ref={resultsRef}>
          {data && formData && (
            <PredictionResults
              data={transformPredictionData(data, formData)}
              isVisible={true}
            />
          )}

          {error && (
            <p className="text-center text-red-500 mt-4">
              {error}
            </p>
          )}
        </div>

        <DataScienceSection />
        <CityVisualization />
        <Footer />
      </main>
    </>
  );
};

export default Index;
