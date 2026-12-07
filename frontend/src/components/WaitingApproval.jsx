import React from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowLeft } from "lucide-react";
import { AuroraBackground } from "./ui/aurora-background";
import { CardSpotlight } from "./ui/card-spotlight";

const WaitingApproval = () => {
  return (
    <AuroraBackground>
      <div className="flex min-h-screen items-center justify-center px-4">
        <CardSpotlight className="w-full max-w-md p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Approval Pending
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Your email is verified and your registration has been sent to your
            department&apos;s Head of Department (HOD). Once approved, you can
            sign in to access your dashboard.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <span>Go to Sign In</span>
            </Link>
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>
          </div>
        </CardSpotlight>
      </div>
    </AuroraBackground>
  );
};

export default WaitingApproval;
