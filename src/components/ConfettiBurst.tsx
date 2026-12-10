import React, { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

interface ConfettiBurstProps {
  triggerKey: number;
}

const COLORS = ["#FACC15", "#FB7185", "#38BDF8", "#4ADE80", "#A78BFA", "#FB923C"];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey }) => {
  const pieces = useMemo(() => {
    if (triggerKey === 0) return [];
    return Array.from({ length: 28 }, (_, i) => {
      const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.12;
      const distance = 90 + (i % 5) * 38;
      return {
        id: `${triggerKey}-${i}`,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 40,
        rotate: (i * 47) % 360,
        color: COLORS[i % COLORS.length],
        size: 8 + (i % 4) * 3,
      };
    });
  }, [triggerKey]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {pieces.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
            animate={{
              x: p.x,
              y: p.y + 120,
              scale: [0.6, 1.15, 0.9],
              opacity: [1, 1, 0],
              rotate: p.rotate + 260,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "absolute",
              width: p.size,
              height: p.size * 0.65,
              backgroundColor: p.color,
              borderRadius: 3,
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
