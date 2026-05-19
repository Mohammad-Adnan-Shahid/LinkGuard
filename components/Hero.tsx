"use client";

import { motion } from "framer-motion";

export default function Hero() {
  return (
    <div className="pt-10 pb-8 text-center relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground mb-4 transition-colors">
          Detect <span className="text-neon-green glow-text-green">Threats</span>. 
          <br />
          Protect Your <span className="text-electric-blue glow-text-blue">Network</span>.
        </h1>
        <p className="text-lg md:text-xl text-foreground/60 max-w-2xl mx-auto font-mono transition-colors">
          Advanced real-time link analysis to safeguard your digital perimeter.
          Scan text, documents, and webpages for malicious intent.
        </p>
      </motion.div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-neon-green/5 blur-[120px] rounded-full -z-10" />
    </div>
  );
}
