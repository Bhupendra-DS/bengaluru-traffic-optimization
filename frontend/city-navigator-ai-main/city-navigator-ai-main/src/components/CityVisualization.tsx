import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";

// City Grid Node
const CityNode = ({ position, delay }: { position: [number, number, number]; delay: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime + delay;
      const intensity = (Math.sin(time * 2) + 1) / 2;
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + intensity * 0.7;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshBasicMaterial color="#22d3ee" transparent opacity={0.5} />
    </mesh>
  );
};

// Traffic Flow Line
const TrafficLine = ({ start, end, delay }: { start: [number, number, number]; end: [number, number, number]; delay: number }) => {
  const lineRef = useRef<THREE.Line>(null);
  
  const points = useMemo(() => {
    const curve = new THREE.LineCurve3(
      new THREE.Vector3(...start),
      new THREE.Vector3(...end)
    );
    return curve.getPoints(20);
  }, [start, end]);

  const geometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [points]);

  useFrame((state) => {
    if (lineRef.current) {
      const time = (state.clock.elapsedTime + delay) % 3;
      (lineRef.current.material as THREE.LineBasicMaterial).opacity = 0.1 + (Math.sin(time * 2) + 1) * 0.2;
    }
  });

  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#06b6d4", transparent: true, opacity: 0.3 }))} ref={lineRef} />
  );
};

// Main City Grid
const CityGrid = () => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  const gridSize = 5;
  const spacing = 1.2;
  
  const nodes = useMemo(() => {
    const result: Array<{ position: [number, number, number]; delay: number }> = [];
    for (let x = -gridSize; x <= gridSize; x++) {
      for (let z = -gridSize; z <= gridSize; z++) {
        const y = Math.sin(x * 0.3) * Math.cos(z * 0.3) * 0.5;
        result.push({
          position: [x * spacing * 0.5, y, z * spacing * 0.5],
          delay: (x + z) * 0.2,
        });
      }
    }
    return result;
  }, []);

  const lines = useMemo(() => {
    const result: Array<{ start: [number, number, number]; end: [number, number, number]; delay: number }> = [];
    for (let x = -gridSize; x < gridSize; x++) {
      for (let z = -gridSize; z <= gridSize; z++) {
        const y1 = Math.sin(x * 0.3) * Math.cos(z * 0.3) * 0.5;
        const y2 = Math.sin((x + 1) * 0.3) * Math.cos(z * 0.3) * 0.5;
        result.push({
          start: [x * spacing * 0.5, y1, z * spacing * 0.5],
          end: [(x + 1) * spacing * 0.5, y2, z * spacing * 0.5],
          delay: (x + z) * 0.1,
        });
      }
    }
    for (let x = -gridSize; x <= gridSize; x++) {
      for (let z = -gridSize; z < gridSize; z++) {
        const y1 = Math.sin(x * 0.3) * Math.cos(z * 0.3) * 0.5;
        const y2 = Math.sin(x * 0.3) * Math.cos((z + 1) * 0.3) * 0.5;
        result.push({
          start: [x * spacing * 0.5, y1, z * spacing * 0.5],
          end: [x * spacing * 0.5, y2, (z + 1) * spacing * 0.5],
          delay: (x + z) * 0.1,
        });
      }
    }
    return result;
  }, []);

  return (
    <group ref={groupRef}>
      {nodes.map((node, i) => (
        <CityNode key={`node-${i}`} position={node.position} delay={node.delay} />
      ))}
      {lines.map((line, i) => (
        <TrafficLine key={`line-${i}`} start={line.start} end={line.end} delay={line.delay} />
      ))}
    </group>
  );
};

const CityVisualization = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Visualizing <span className="gradient-text">Urban Flow</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            An abstract representation of city traffic patterns — nodes light up based on congestion levels.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative h-[500px] card-glow overflow-hidden"
        >
          <Canvas camera={{ position: [8, 6, 8], fov: 50 }}>
            <ambientLight intensity={0.2} />
            <pointLight position={[10, 10, 10]} intensity={0.5} color="#22d3ee" />
            <pointLight position={[-10, -10, -10]} intensity={0.3} color="#06b6d4" />
            <CityGrid />
            <OrbitControls 
              enableZoom={false} 
              enablePan={false}
              autoRotate
              autoRotateSpeed={0.5}
              maxPolarAngle={Math.PI / 2.5}
              minPolarAngle={Math.PI / 4}
            />
          </Canvas>
          
          {/* Overlay gradient */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-transparent to-transparent" />
        </motion.div>
      </div>
    </section>
  );
};

export default CityVisualization;
