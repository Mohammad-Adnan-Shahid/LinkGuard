"use client";

import { motion } from "framer-motion";

export default function Hero() {
  return (
    <div className="pt-12 pb-10 text-center relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
          Detect <span className="text-primary">threats</span>. 
          <br />
          Protect your <span className="text-primary">network</span>.
        </h1>
        <p className="text-base md:text-lg text-foreground/60 max-w-2xl mx-auto">
          Advanced real-time link analysis to safeguard your digital perimeter.
          Scan text, documents, and webpages for malicious intent.
        </p>
      </motion.div>
    </div>
  );
}
