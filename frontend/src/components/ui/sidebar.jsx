import React, { createContext, useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "../../lib/utils";

const SidebarContext = createContext(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const Sidebar = ({ children, open, setOpen, animate = true }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const resolvedOpen = open !== undefined ? open : internalOpen;
  const resolvedSetOpen = setOpen !== undefined ? setOpen : setInternalOpen;

  return (
    <SidebarContext.Provider
      value={{ open: resolvedOpen, setOpen: resolvedSetOpen, animate }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const SidebarBody = ({ className, children, title = "Digital Classroom" }) => {
  return (
    <>
      <DesktopSidebar className={className}>{children}</DesktopSidebar>
      <MobileSidebar className={className} title={title}>
        {children}
      </MobileSidebar>
    </>
  );
};

export const DesktopSidebar = ({ className, children }) => {
  const { open, setOpen, animate } = useSidebar();

  return (
    <motion.aside
      className={cn(
        "hidden md:flex md:flex-col shrink-0 border-r border-zinc-800/80 bg-zinc-950/90 px-3 py-4 backdrop-blur-xl",
        className
      )}
      animate={{
        width: animate ? (open ? "260px" : "76px") : "260px",
      }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {children}
    </motion.aside>
  );
};

export const MobileSidebar = ({ className, children, title }) => {
  const { open, setOpen } = useSidebar();

  return (
    <>
      <div className="flex h-14 w-full items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 backdrop-blur-xl md:hidden sticky top-0 z-40">
        <span className="font-display text-base font-bold tracking-tight text-white">
          {title}
        </span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className={cn(
                "fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-zinc-800 bg-zinc-950 p-5 md:hidden",
                className
              )}
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
                <span className="font-display text-base font-bold text-white">
                  {title}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export const SidebarItem = ({
  icon,
  label,
  active = false,
  badge,
  onClick,
  className,
}) => {
  const { open, setOpen, animate } = useSidebar();

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        if (window.innerWidth < 768) setOpen(false);
      }}
      className={cn(
        "group/sidebar flex w-full items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
        active
          ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
          : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent",
        className
      )}
    >
      <span className="shrink-0">{icon}</span>
      <motion.span
        animate={{
          display: animate ? (open ? "inline-flex" : "none") : "inline-flex",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        transition={{ duration: 0.15 }}
        className="flex-1 items-center justify-between whitespace-nowrap text-left"
      >
        <span>{label}</span>
        {badge !== undefined && badge > 0 && (
          <span className="ml-2 rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs font-semibold text-indigo-300">
            {badge}
          </span>
        )}
      </motion.span>
    </button>
  );
};
