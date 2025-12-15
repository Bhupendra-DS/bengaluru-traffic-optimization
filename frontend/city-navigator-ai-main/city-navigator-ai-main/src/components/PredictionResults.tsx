import { motion } from "framer-motion";
import { 
  Clock, 
  Timer, 
  AlertTriangle, 
  CheckCircle2, 
  Cloud, 
  Construction, 
  BarChart3,
  Navigation,
  MapPin,
  ExternalLink,
  Zap,
  TrendingUp,
  Target,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface PredictionData {
  trafficVolume: number;
  travelTimeIndex: number;
  estimatedTime: number;
  delay: number;
  recommendedDeparture: string;
  congestionLevel: "Low" | "Moderate" | "High";
  lateRiskPercent: number;
  lateRiskLevel: "Low" | "Medium" | "High";
  confidenceScore: number;  // Prediction confidence (0-100)
  explanationFactors: string[];  // Explainable AI factors
  weather: string;
  roadCondition: string;
  bestRoute: string;
  startLocation: string;
  destination: string;
  vehicleMode: string;
}

interface PredictionResultsProps {
  data: PredictionData;
  isVisible: boolean;
}

const PredictionResults = ({ data, isVisible }: PredictionResultsProps) => {
  if (!isVisible) return null;

  const getCongestionColor = (level: string) => {
    switch (level) {
      case "Low": return "text-green-400";
      case "Moderate": return "text-yellow-400";
      case "High": return "text-accent";
      default: return "text-primary";
    }
  };

  const getCongestionBg = (level: string) => {
    switch (level) {
      case "Low": return "bg-green-400/20 border-green-400/30";
      case "Moderate": return "bg-yellow-400/20 border-yellow-400/30";
      case "High": return "bg-accent/20 border-accent/30";
      default: return "bg-primary/20 border-primary/30";
    }
  };

  const getLateRiskColor = (level: "Low" | "Medium" | "High") => {
    switch (level) {
      case "Low": return "text-green-400";
      case "Medium": return "text-amber-400";
      case "High": return "text-red-400";
      default: return "text-primary";
    }
  };

  const openGoogleMaps = () => {
    const origin = encodeURIComponent(data.startLocation + ", Bengaluru");
    const destination = encodeURIComponent(data.destination + ", Bengaluru");
    // Map vehicle mode to Google Maps travel mode
    const travelMode = data.vehicleMode === "transit" ? "transit" : "driving";
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=${travelMode}`;
    window.open(url, "_blank");
  };

  const primaryResults = [
    {
      icon: Clock,
      label: "Recommended Departure",
      value: data.recommendedDeparture,
      isPrimary: true,
    },
    {
      icon: Timer,
      label: "Traffic-adjusted ETA",
      value: `${data.estimatedTime}`,
      unit: "minutes",
    },
    {
      icon: AlertTriangle,
      label: "Expected Delay",
      value: `${data.delay}`,
      unit: "min",
      isWarning: data.delay > 10,
    },
    {
      icon: TrendingUp,
      label: "Congestion Level",
      value: data.congestionLevel,
      customColor: getCongestionColor(data.congestionLevel),
    },
    {
      icon: Target,
      label: "Prediction Confidence",
      value: `${data.confidenceScore}`,
      unit: "%",
      customColor: data.confidenceScore >= 80 ? "text-green-400" : data.confidenceScore >= 70 ? "text-yellow-400" : "text-orange-400",
    },
    {
      icon: AlertTriangle,
      label: "Late Arrival Risk",
      value: `${data.lateRiskPercent}`,
      unit: `% • ${data.lateRiskLevel} Risk`,
      customColor: getLateRiskColor(data.lateRiskLevel),
      isWarning: data.lateRiskLevel === "High"
    },
  ];

  const insightCards = [
    {
      icon: Cloud,
      label: "Weather Considered",
      value: data.weather,
      description: "Current atmospheric conditions",
    },
    {
      icon: Construction,
      label: "Road Conditions",
      value: data.roadCondition,
      description: "Construction & maintenance status",
    },
    {
      icon: BarChart3,
      label: "Traffic Volume",
      value: `${data.trafficVolume.toLocaleString()} vehicles/hr`,
      description: "Based on historical patterns",
    },
    {
      icon: Zap,
      label: "Travel Time Index",
      value: `${data.travelTimeIndex.toFixed(2)}×`,
      description: "Current vs free-flow travel time",
    },
  ];

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 mb-6">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <span className="text-sm text-green-400 font-medium">Analysis Complete</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Your <span className="gradient-text">Smart</span> Prediction
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Automatically inferred using historical data and machine learning
          </p>
        </motion.div>

        {/* Route Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <div className="glass rounded-2xl p-6 flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              <span className="font-medium">{data.startLocation}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-8 h-0.5 bg-gradient-to-r from-primary to-primary/50" />
              <Navigation className="w-4 h-4" />
              <div className="w-8 h-0.5 bg-gradient-to-l from-primary to-primary/50" />
            </div>
            <div className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-primary" />
              <span className="font-medium">{data.destination}</span>
            </div>
          </div>
        </motion.div>

        {/* PRIMARY: Recommended Departure Time - HERO CARD */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-3xl mx-auto mb-10"
        >
          <div className="card-highlight p-10 text-center relative overflow-hidden">
            {/* Animated rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 rounded-full border border-primary/20 animate-ping opacity-20" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 rounded-full border border-primary/10 animate-pulse" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="p-4 rounded-2xl bg-primary/20 border border-primary/30">
                  <Clock className="w-10 h-10 text-primary" />
                </div>
              </div>
              <p className="text-lg text-muted-foreground mb-3">Leave By</p>
              <div className="text-6xl md:text-8xl font-bold gradient-text text-glow mb-4">
                {data.recommendedDeparture}
              </div>
              <p className="text-muted-foreground max-w-md mx-auto">
                Reach your class on time with minimal delays based on current conditions.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Primary Result Cards */}
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto mb-12">
          {primaryResults.slice(1).map((result, index) => (
            <motion.div
              key={result.label}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 + 0.1 * index }}
              className="card-glow p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2.5 rounded-xl ${result.isWarning ? "bg-accent/20" : "bg-secondary"}`}>
                  <result.icon className={`w-5 h-5 ${result.isWarning ? "text-accent" : result.customColor || "text-primary"}`} />
                </div>
                <span className="text-sm text-muted-foreground">{result.label}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className={`text-4xl font-bold ${result.isWarning ? "text-accent" : result.customColor || "text-foreground"}`}>
                  {result.value}
                </span>
                {result.unit && (
                  <span className="text-sm text-muted-foreground">{result.unit}</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Best Route & Google Maps Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="glass rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Recommended Route</p>
                <p className="font-semibold text-lg">{data.bestRoute}</p>
              </div>
              <Button 
                variant="hero" 
                size="lg"
                onClick={openGoogleMaps}
                className="shrink-0"
              >
                <Navigation className="w-4 h-4" />
                Open in Google Maps
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* FEATURE 2: Explainable AI - Why this prediction? */}
        {data.explanationFactors && data.explanationFactors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="max-w-3xl mx-auto mb-12"
          >
            <div className="card-glow p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                  <Lightbulb className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-1">Why this prediction?</h3>
                  <p className="text-sm text-muted-foreground">
                    AI-generated explanation of the prediction factors
                  </p>
                </div>
              </div>
              <ul className="space-y-3">
                {data.explanationFactors.map((factor, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 + 0.1 * index }}
                    className="flex items-start gap-3 text-foreground"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    <span className="text-base leading-relaxed">{factor}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        {/* System-Analyzed Factors */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="max-w-5xl mx-auto"
        >
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold mb-2">System-Analyzed Factors</h3>
            <p className="text-sm text-muted-foreground">
              These conditions were automatically detected and factored into your prediction
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {insightCards.map((card, index) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.85 + 0.05 * index }}
                className="glass rounded-xl p-5 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-2 mb-3">
                  <card.icon className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wide">{card.label}</span>
                </div>
                <p className="font-semibold text-lg mb-1">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Disclaimer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          className="text-center text-xs text-muted-foreground mt-12 max-w-lg mx-auto"
        >
          Predictions are based on historical traffic patterns and real-time data analysis. 
          Actual conditions may vary. Always check live traffic before departure.
        </motion.p>
      </div>
    </section>
  );
};

export default PredictionResults;
