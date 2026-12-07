import React from "react";

const Loader = ({ label = "Loading workspace..." }) => {
  return (
    <div className="flex min-h-[240px] w-full flex-col items-center justify-center gap-4 p-8">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-zinc-800" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-indigo-500 border-r-cyan-400" />
      </div>
      <p className="text-sm font-medium text-zinc-400 animate-pulse">{label}</p>
    </div>
  );
};

export default Loader;
