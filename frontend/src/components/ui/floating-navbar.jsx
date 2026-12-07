import React from "react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

export const FloatingNav = ({ children, className }) => {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "sticky top-4 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-6xl items-center justify-between rounded-2xl border border-zinc-800/80 bg-zinc-950/75 px-4 py-3 shadow-2xl shadow-black/40 backdrop-blur-xl sm:px-6",
        className
      )}
    >
      {children}
    </motion.header>
  );
};
