import React from "react";
import { cn } from "../../lib/utils";

export const ShimmerButton = ({
  children,
  className,
  disabled,
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-[linear-gradient(110deg,#312e81,45%,#4f46e5,55%,#312e81)] bg-[length:200%_100%] px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:animate-shimmer hover:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const MovingBorderButton = ({
  children,
  className,
  containerClassName,
  ...props
}) => {
  return (
    <button
      className={cn(
        "relative inline-flex h-11 overflow-hidden rounded-xl p-[1px] focus:outline-none focus:ring-2 focus:ring-indigo-400/50 disabled:opacity-50",
        containerClassName
      )}
      {...props}
    >
      <span className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#6366f1_0%,#06b6d4_50%,#6366f1_100%)]" />
      <span
        className={cn(
          "inline-flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-[11px] bg-zinc-950 px-5 py-2 text-sm font-semibold text-white backdrop-blur-3xl transition hover:bg-zinc-900",
          className
        )}
      >
        {children}
      </span>
    </button>
  );
};
