import { motion } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { MapPin, Navigation, Clock, Sparkles, Brain, Car, Bike, Bus } from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

interface CommutePlannerProps {
  onSubmit: (data: CommuteData) => void;
  isProcessing: boolean;
}

export interface CommuteData {
  startLocation: string;
  destination: string;
  classTime: string;
  vehicleMode: string;
}

const locations = [
  "Koramangala",
  "Indiranagar", 
  "Whitefield",
  "Electronic City",
  "HSR Layout",
  "Marathahalli",
  "BTM Layout",
  "Jayanagar",
  "Yelahanka",
  "Hebbal",
  "Malleshwaram",
  "Banashankari",
];

const destinations = [
  "RV College of Engineering",
  "PES University",
  "Christ University",
  "BMS College of Engineering",
  "BMSCE Campus",
  "Jain University",
  "MS Ramaiah Institute",
  "RVCE Campus",
  "DSCE Campus",
  "NMIT Campus",
];

const times = [
  "7:00 AM", "7:30 AM", "8:00 AM", "8:30 AM", "9:00 AM", 
  "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "1:00 PM", "2:00 PM"
];

// AI Assistant Orb
const AIOrb = ({ isActive, isProcessing }: { isActive: boolean; isProcessing: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * (isProcessing ? 2 : 0.5);
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * (isProcessing ? 3 : 1)) * 0.15;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -state.clock.elapsedTime * 0.8;
      innerRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.05);
    }
  });

  return (
    <group>
      <Sphere ref={meshRef} args={[0.6, 64, 64]}>
        <MeshDistortMaterial
          color={isProcessing ? "#22d3ee" : isActive ? "#06b6d4" : "#0891b2"}
          attach="material"
          distort={isProcessing ? 0.6 : isActive ? 0.4 : 0.25}
          speed={isProcessing ? 8 : isActive ? 4 : 2}
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.9}
        />
      </Sphere>
      <Sphere ref={innerRef} args={[0.35, 32, 32]}>
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#22d3ee"
          emissiveIntensity={isProcessing ? 2 : 0.5}
          transparent
          opacity={0.6}
        />
      </Sphere>
    </group>
  );
};

const CommutePlanner = ({ onSubmit, isProcessing }: CommutePlannerProps) => {
  const [formData, setFormData] = useState<CommuteData>({
    startLocation: "",
    destination: "",
    classTime: "",
    vehicleMode: "driving",
  });
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = () => {
    if (formData.startLocation && formData.destination && formData.classTime && formData.vehicleMode) {
      onSubmit(formData);
    }
  };

  const isFormComplete = formData.startLocation && formData.destination && formData.classTime && formData.vehicleMode;

  const getAssistantMessage = () => {
    if (isProcessing) {
      return "Analyzing traffic patterns, weather data, and road conditions...";
    }
    if (!formData.startLocation) {
      return "Hello! I'm your AI commute assistant. Start by selecting where you're coming from.";
    }
    if (!formData.destination) {
      return `Got it! You're starting from ${formData.startLocation}. Now, where's your college?`;
    }
    if (!formData.classTime) {
      return `${formData.destination} — nice choice! What time does your class start?`;
    }
    return "Perfect! Hit the button and I'll analyze the best route and departure time for you.";
  };

  return (
    <section id="planner" className="py-24 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Brain className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">AI-Powered Analysis</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Tell Us <span className="gradient-text">3 Things</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            We'll handle the rest — weather, traffic, road conditions, and optimal timing.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8 items-center max-w-6xl mx-auto">
          {/* AI Assistant */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="card-glow p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium text-primary">AI Assistant Active</span>
              </div>
              
              <div className="h-[220px] mb-4">
                <Canvas camera={{ position: [0, 0, 2.5], fov: 45 }}>
                  <ambientLight intensity={0.4} />
                  <pointLight position={[5, 5, 5]} intensity={1} color="#22d3ee" />
                  <pointLight position={[-5, -5, 5]} intensity={0.5} color="#06b6d4" />
                  <AIOrb isActive={isHovered || !!isFormComplete} isProcessing={isProcessing} />
                </Canvas>
              </div>

              <motion.div
                key={getAssistantMessage()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-xl p-4"
              >
                <p className="text-sm text-foreground leading-relaxed">
                  {getAssistantMessage()}
                </p>
              </motion.div>

              <p className="text-xs text-muted-foreground mt-4 text-center">
                Powered by machine learning & historical data
              </p>
            </div>
          </motion.div>

          {/* Simplified Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-3"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div className="card-glow p-8">
              <div className="space-y-6">
                {/* Input 1: Start Location */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  <label className="flex items-center gap-3 text-sm font-medium mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">Where are you coming from?</span>
                  </label>
                  <Select
                    value={formData.startLocation}
                    onValueChange={(value) => setFormData({ ...formData, startLocation: value })}
                  >
                    <SelectTrigger className="w-full h-14 bg-secondary/50 border-border/50 hover:border-primary/50 transition-all text-base">
                      <SelectValue placeholder="Select your area (Home / Hostel)" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {locations.map((location) => (
                        <SelectItem key={location} value={location} className="text-base">
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </motion.div>

                {/* Input 2: Destination */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                >
                  <label className="flex items-center gap-3 text-sm font-medium mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Navigation className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">Where's your college?</span>
                  </label>
                  <Select
                    value={formData.destination}
                    onValueChange={(value) => setFormData({ ...formData, destination: value })}
                  >
                    <SelectTrigger className="w-full h-14 bg-secondary/50 border-border/50 hover:border-primary/50 transition-all text-base">
                      <SelectValue placeholder="Select your destination" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {destinations.map((dest) => (
                        <SelectItem key={dest} value={dest} className="text-base">
                          {dest}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </motion.div>

                {/* Input 3: Class Time */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                >
                  <label className="flex items-center gap-3 text-sm font-medium mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">What time does your class start?</span>
                  </label>
                  <Select
                    value={formData.classTime}
                    onValueChange={(value) => setFormData({ ...formData, classTime: value })}
                  >
                    <SelectTrigger className="w-full h-14 bg-secondary/50 border-border/50 hover:border-primary/50 transition-all text-base">
                      <SelectValue placeholder="Select class start time" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {times.map((time) => (
                        <SelectItem key={time} value={time} className="text-base">
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </motion.div>

                {/* Input 4: Vehicle Mode */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.35 }}
                >
                  <label className="flex items-center gap-3 text-sm font-medium mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Car className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">How are you traveling?</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, vehicleMode: "driving" })}
                      className={`h-14 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        formData.vehicleMode === "driving"
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 bg-secondary/50 hover:border-primary/50"
                      }`}
                    >
                      <Car className="w-4 h-4" />
                      <span className="text-sm font-medium">Car</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, vehicleMode: "two_wheeler" })}
                      className={`h-14 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        formData.vehicleMode === "two_wheeler"
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 bg-secondary/50 hover:border-primary/50"
                      }`}
                    >
                      <Bike className="w-4 h-4" />
                      <span className="text-sm font-medium">Bike</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, vehicleMode: "transit" })}
                      className={`h-14 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                        formData.vehicleMode === "transit"
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 bg-secondary/50 hover:border-primary/50"
                      }`}
                    >
                      <Bus className="w-4 h-4" />
                      <span className="text-sm font-medium">Bus</span>
                    </button>
                  </div>
                </motion.div>

                {/* Submit Button */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.4 }}
                  className="pt-4"
                >
                  <Button
                    variant="hero"
                    size="xl"
                    onClick={handleSubmit}
                    disabled={!isFormComplete || isProcessing}
                    className="w-full group"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        Get Smart Prediction
                      </>
                    )}
                  </Button>
                </motion.div>
              </div>

              {/* System inference note */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.5 }}
                className="mt-6 pt-6 border-t border-border/50"
              >
                <p className="text-xs text-muted-foreground text-center">
                  ✨ Weather, road conditions, traffic patterns & congestion are automatically analyzed
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CommutePlanner;
