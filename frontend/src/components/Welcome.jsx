import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Video,
  MessageSquare,
} from "lucide-react";
import { AuroraBackground } from "./ui/aurora-background";
import { FloatingNav } from "./ui/floating-navbar";
import { BentoGrid, BentoGridItem } from "./ui/bento-grid";
import { MovingBorderButton, ShimmerButton } from "./ui/moving-border";

const features = [
  {
    title: "Role-Based Academic Control",
    description:
      "Dedicated workspaces for HODs, Teachers, and Students with department-scoped approvals and academic records.",
    icon: <ShieldCheck className="h-5 w-5 text-indigo-400" />,
    badge: "HOD • Teacher • Student",
  },
  {
    title: "Subjects, Materials & Announcements",
    description:
      "Create subjects with instant 6-character join codes, share Cloudinary attachments, external links, and threaded discussions.",
    icon: <BookOpen className="h-5 w-5 text-cyan-400" />,
    badge: "Real-Time Feed",
  },
  {
    title: "Live WebRTC Video Classrooms",
    description:
      "Host interactive video lectures with instant meeting codes, peer-to-peer video, and live classroom chat.",
    icon: <Video className="h-5 w-5 text-violet-400" />,
    badge: "HD Audio & Video",
  },
  {
    title: "Collaborative Q&A Comments",
    description:
      "Students and faculty discuss announcements right inside each subject stream with clear role badges.",
    icon: <MessageSquare className="h-5 w-5 text-emerald-400" />,
    badge: "Instant Feedback",
  },
  {
    title: "Verified Onboarding",
    description:
      "Email OTP verification paired with HOD approval ensures only authorized students and faculty enter your campus.",
    icon: <Sparkles className="h-5 w-5 text-amber-400" />,
    badge: "OTP + Approval",
  },
  {
    title: "Mobile, Tablet & Desktop Ready",
    description:
      "Built from the ground up with fluid responsive layouts so you can teach or attend from any screen.",
    icon: <GraduationCap className="h-5 w-5 text-pink-400" />,
    badge: "Cross-Device",
  },
];

const Welcome = () => {
  return (
    <AuroraBackground>
      <div className="min-h-screen flex flex-col justify-between pb-16">
        <FloatingNav>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Digital Classroom
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
            >
              Sign in
            </Link>
            <Link to="/signup">
              <ShimmerButton className="h-9 px-4 text-xs sm:text-sm">
                Get Started
              </ShimmerButton>
            </Link>
          </div>
        </FloatingNav>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 pt-14 text-center sm:px-6 md:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next-Generation Campus Collaboration</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-6 max-w-4xl bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text font-display text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
          >
            Your Entire Department, Connected in One Workspace.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base md:text-lg"
          >
            Streamline academic approvals, subject resources, announcements, and
            live video classrooms across HODs, teachers, and students—on mobile,
            tablet, and desktop.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4"
          >
            <Link to="/signup" className="w-full sm:w-auto">
              <MovingBorderButton containerClassName="w-full sm:w-auto">
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" />
              </MovingBorderButton>
            </Link>
            <Link
              to="/login"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/70 px-6 text-sm font-semibold text-zinc-200 backdrop-blur-md transition hover:border-zinc-700 hover:bg-zinc-800 sm:w-auto"
            >
              Sign in to Dashboard
            </Link>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-16 w-full text-left md:mt-20"
          >
            <BentoGrid>
              {features.map((item) => (
                <BentoGridItem
                  key={item.title}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                  header={
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-zinc-800 bg-zinc-950/80 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                        {item.badge}
                      </span>
                    </div>
                  }
                />
              ))}
            </BentoGrid>
          </motion.section>
        </main>
      </div>
    </AuroraBackground>
  );
};

export default Welcome;
