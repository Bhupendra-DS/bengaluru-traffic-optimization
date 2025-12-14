import { motion } from "framer-motion";
import { Database, Cog, Brain, Lightbulb, ArrowRight } from "lucide-react";

const steps = [
  {
    icon: Database,
    title: "Historical Traffic Data",
    description: "Years of traffic patterns from Bengaluru's roads, including peak hours, weather impacts, and special events.",
    color: "from-cyan-500 to-blue-500",
  },
  {
    icon: Cog,
    title: "Feature Engineering",
    description: "Extracting meaningful patterns: time of day, day of week, weather conditions, roadwork status, and area characteristics.",
    color: "from-blue-500 to-purple-500",
  },
  {
    icon: Brain,
    title: "ML Prediction",
    description: "Random Forest and Gradient Boosting models trained on 10,000+ data points to predict traffic volume and travel time.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: Lightbulb,
    title: "Smart Recommendation",
    description: "Converting predictions into actionable advice: optimal departure time tailored to your specific commute.",
    color: "from-pink-500 to-orange-500",
  },
];

const DataScienceSection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent opacity-50" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-secondary/50 border border-border/50 text-sm text-primary mb-6">
            Behind the Scenes
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            How <span className="gradient-text">Data Science</span> Powers This System
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            From raw data to intelligent recommendations — a peek into the machine learning pipeline 
            that makes smart commute planning possible.
          </p>
        </motion.div>

        {/* Flow Diagram */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 * index }}
              className="relative"
            >
              <div className="card-glow p-6 h-full group hover:border-primary/30 transition-colors">
                {/* Step number */}
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-sm font-mono text-primary">
                  {index + 1}
                </div>

                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} p-0.5 mb-5`}>
                  <div className="w-full h-full rounded-xl bg-card flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-3 group-hover:text-primary transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Arrow connector */}
              {index < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                  <ArrowRight className="w-6 h-6 text-primary/50" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-4 px-6 py-4 rounded-xl bg-secondary/30 border border-border/50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-muted-foreground">Model Accuracy:</span>
              <span className="font-mono text-primary font-semibold">95.2%</span>
            </div>
            <div className="w-px h-6 bg-border" />
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Training Data:</span>
              <span className="font-mono text-primary font-semibold">10,000+ records</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default DataScienceSection;
