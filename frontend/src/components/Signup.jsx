import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { DEPARTMENTS, GENDERS, YEARS } from "../constants/departments";
import { BackgroundBeams } from "./ui/background-beams";
import { CardSpotlight } from "./ui/card-spotlight";
import { ShimmerButton } from "./ui/moving-border";

const inputClass =
  "h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    studentClass: "",
    userType: "student",
    department: "",
    gender: "",
    mobileNumber: "",
  });

  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { saveAuth } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendOtp = async () => {
    if (!formData.email.trim()) {
      toast.error("Please enter your email address first.");
      return;
    }
    setIsSendingOtp(true);
    setError("");
    try {
      const { data } = await api.post("/auth/send-otp", {
        email: formData.email.trim(),
      });
      setIsOtpSent(true);
      toast.success(data.message || "OTP sent to your email!");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send OTP.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      toast.error("Enter the 6-digit OTP.");
      return;
    }
    setIsVerifyingOtp(true);
    setError("");
    try {
      const { data } = await api.post("/auth/verify-otp", {
        email: formData.email.trim(),
        otp: otp.trim(),
      });
      setIsOtpVerified(true);
      toast.success(data.message || "Email verified!");
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid or expired OTP.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isOtpVerified) {
      toast.error("Please verify your email with OTP first.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const payload = {
        ...formData,
        email: formData.email.trim(),
        name: formData.name.trim(),
      };
      if (payload.userType !== "student") {
        delete payload.studentClass;
        delete payload.mobileNumber;
      }

      const { data } = await api.post("/auth/signup", payload);

      if (data.user?.userType === "hod" && data.token) {
        saveAuth({ token: data.token, user: data.user });
        toast.success("HOD account created!");
        navigate("/hod-dash");
      } else {
        toast.success("Account created! Waiting for HOD approval.");
        navigate("/waiting-approval");
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Signup failed. Try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-zinc-950 bg-grid-white px-4 py-10">
      <BackgroundBeams />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-xl"
      >
        <Link
          to="/"
          className="mb-6 flex items-center justify-center gap-2.5 text-white"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/25">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            Digital Classroom
          </span>
        </Link>

        <CardSpotlight className="p-6 sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-white">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Verify your email with OTP, then complete your academic profile.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email + OTP Verification */}
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-4 space-y-3">
              <label className="block text-xs font-medium text-zinc-300">
                1. Email Verification
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="email"
                    name="email"
                    required
                    disabled={isOtpVerified}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@college.edu"
                    className={`${inputClass} pl-10 disabled:opacity-60`}
                  />
                </div>
                {!isOtpVerified && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp}
                    className="h-11 shrink-0 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/25 disabled:opacity-50"
                  >
                    {isSendingOtp
                      ? "Sending..."
                      : isOtpSent
                      ? "Resend OTP"
                      : "Send OTP"}
                  </button>
                )}
              </div>

              {isOtpSent && !isOtpVerified && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isVerifyingOtp}
                    className="h-11 shrink-0 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {isVerifyingOtp ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              )}

              {isOtpVerified && (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Email verified successfully</span>
                </div>
              )}
            </div>

            {/* Profile Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  minLength={3}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Alex Johnson"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Role
                </label>
                <select
                  name="userType"
                  value={formData.userType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="hod">HOD (Department Head)</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Department
                </label>
                <select
                  name="department"
                  required
                  value={formData.department}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Gender
                </label>
                <select
                  name="gender"
                  required
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select Gender</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              {formData.userType === "student" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Academic Year
                    </label>
                    <select
                      name="studentClass"
                      required
                      value={formData.studentClass}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select Year</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      required
                      pattern="\d{10}"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      placeholder="9876543210"
                      className={inputClass}
                    />
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <ShimmerButton
              type="submit"
              disabled={!isOtpVerified || isSubmitting}
              className="mt-2 w-full"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
            </ShimmerButton>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Sign in
            </Link>
          </p>
        </CardSpotlight>
      </motion.div>
    </div>
  );
};

export default Signup;
