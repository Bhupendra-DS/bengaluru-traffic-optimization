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
  const [showLearnMore, setShowLearnMore] = useState(false);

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
      lateRiskPercent: response.late_risk_percent ?? 0,
      lateRiskLevel: response.late_risk_level ?? "Low",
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

  const displayData = data && formData ? transformPredictionData(data, formData) : null;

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
        <HeroSection 
          onPlanCommute={scrollToPlanner} 
          onLearnMore={() => setShowLearnMore(true)}
        />
        
        <div ref={plannerRef}>
          <CommutePlanner
            onSubmit={handleSubmit}
            isProcessing={loading}
          />
        </div>

        <div ref={resultsRef}>
          {displayData && (
            <PredictionResults
              data={displayData}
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

      {/* Learn More Modal */}
      {showLearnMore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-card border border-border/50 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Learn More</h2>
                <p className="text-sm text-muted-foreground">Understand how the prediction is made.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowLearnMore(false)}>
                Close
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">How this prediction works</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>We use Google Maps to calculate real route distance and base travel time.</li>
                  <li>Machine Learning models trained on historical Bengaluru traffic predict congestion patterns.</li>
                  <li>The final ETA is adjusted using historical congestion risk.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Why your time may differ from Google Maps</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Google Maps shows real-time best-case navigation ETA.</li>
                  <li>Our system predicts typical congestion based on past data.</li>
                  <li>We recommend conservative departure times to avoid late arrival.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Understanding the metrics</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>
                    Traffic Volume: {displayData ? (displayData.trafficVolume > 35000 ? "High" : displayData.trafficVolume > 20000 ? "Medium" : "Low") : "Pending"}
                  </li>
                  <li>Congestion Level: {displayData ? displayData.congestionLevel : "Pending"}</li>
                  <li>Travel Time Index: {displayData ? displayData.travelTimeIndex : "Pending"}</li>
                  <li>Late Arrival Risk: {displayData ? `${displayData.lateRiskPercent}%` : "Pending"}</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">When to trust this prediction</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Best for planning ahead (15–60 minutes before travel)</li>
                  <li>Most reliable during peak hours</li>
                  <li>Designed to reduce late attendance risk</li>
                </ul>
              </div>

              <p className="text-xs text-muted-foreground">
                Predictions are based on historical traffic patterns, not live incidents.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Index;
