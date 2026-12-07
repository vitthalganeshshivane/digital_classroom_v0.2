import React from "react";
import { cn } from "../../lib/utils";

export const BentoGrid = ({ className, children }) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  onClick,
  children,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group/bento row-span-1 flex flex-col justify-between space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 shadow-xl backdrop-blur-md transition duration-200 hover:border-indigo-500/40 hover:shadow-indigo-500/10",
        onClick && "cursor-pointer",
        className
      )}
    >
      {header}
      <div className="transition duration-200 group-hover/bento:translate-x-1">
        {icon && <div className="mb-2 text-indigo-400">{icon}</div>}
        {title && (
          <div className="font-display text-base font-bold text-zinc-100">
            {title}
          </div>
        )}
        {description && (
          <div className="mt-1 text-xs leading-relaxed text-zinc-400">
            {description}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
