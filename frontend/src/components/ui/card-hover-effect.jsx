import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../../lib/utils";

export const HoverEffect = ({ items, className, renderItem }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {items.map((item, idx) => (
        <div
          key={item.id || item._id || idx}
          className="group relative block h-full w-full p-1.5"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 block h-full w-full rounded-2xl bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-cyan-500/15 border border-indigo-500/30"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 0.15 },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.15, delay: 0.1 },
                }}
              />
            )}
          </AnimatePresence>
          <div className="relative z-20 h-full w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-5 backdrop-blur-md transition-colors group-hover:border-zinc-700">
            {renderItem ? renderItem(item, idx) : null}
          </div>
        </div>
      ))}
    </div>
  );
};
