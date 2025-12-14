import { motion } from "framer-motion";
import { Brain, GraduationCap, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-16 border-t border-border/50 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          {/* Project Title */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-primary/10">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-bold">CommuteIQ</h3>
          </div>

          {/* Subtitle */}
          <p className="text-muted-foreground mb-6">
            Smart Traffic Prediction for Bengaluru Students
          </p>

          {/* Academic Info */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-8">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span>Final Year BTech CSE Project</span>
            </div>
            <div className="w-px h-4 bg-border hidden sm:block" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              <span>Bengaluru, India</span>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/50 mb-8">
            <span className="text-xs text-muted-foreground">Built with</span>
            <span className="text-xs font-medium text-primary">Data Science</span>
            <span className="text-xs text-muted-foreground">&</span>
            <span className="text-xs font-medium text-primary">Machine Learning</span>
          </div>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} • A Data-Driven Approach to Urban Mobility
          </p>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
