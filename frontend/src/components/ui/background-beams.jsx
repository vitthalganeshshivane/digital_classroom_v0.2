import React from "react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

export const BackgroundBeams = ({ className }) => {
  const paths = [
    "M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875",
    "M-359 -205C-359 -205 -291 200 173 327C637 454 705 859 705 859",
    "M-338 -221C-338 -221 -270 184 194 311C658 438 726 843 726 843",
    "M-317 -237C-317 -237 -249 168 215 295C679 422 747 827 747 827",
    "M-296 -253C-296 -253 -228 152 236 279C700 406 768 811 768 811",
    "M-275 -269C-275 -269 -207 136 257 263C721 390 789 795 789 795",
  ];

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden [mask-repeat:no-repeat] [mask-size:40px]",
        className
      )}
    >
      <svg
        className="pointer-events-none absolute z-0 h-full w-full"
        width="100%"
        height="100%"
        viewBox="0 0 696 316"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {paths.map((path, index) => (
          <motion.path
            key={`path-${index}`}
            d={path}
            stroke={`url(#linearGradient-${index})`}
            strokeOpacity="0.35"
            strokeWidth="0.6"
          />
        ))}
        <defs>
          {paths.map((_, index) => (
            <motion.linearGradient
              id={`linearGradient-${index}`}
              key={`gradient-${index}`}
              initial={{ x1: "0%", x2: "0%", y1: "0%", y2: "0%" }}
              animate={{
                x1: ["0%", "100%"],
                x2: ["0%", "95%"],
                y1: ["0%", "100%"],
                y2: ["0%", `${93 + index * 2}%`],
              }}
              transition={{
                duration: 10 + index * 2,
                ease: "easeInOut",
                repeat: Infinity,
                delay: index * 0.8,
              }}
            >
              <stop stopColor="#6366f1" stopOpacity="0" />
              <stop stopColor="#6366f1" />
              <stop offset="32.5%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </motion.linearGradient>
          ))}
        </defs>
      </svg>
    </div>
  );
};
