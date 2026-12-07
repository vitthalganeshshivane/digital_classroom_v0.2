import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Building2,
  GraduationCap,
  LogOut,
  Plus,
  Video,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Loader from "../Loader";
import { Sidebar, SidebarBody, SidebarItem } from "../ui/sidebar";
import { HoverEffect } from "../ui/card-hover-effect";
import { ShimmerButton } from "../ui/moving-border";

const StudentDash = () => {
  const [student, setStudent] = useState(null);
  const [joinedSubjects, setJoinedSubjects] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fetchDashboardData = useCallback(async () => {
    try {
      const [meRes, subRes] = await Promise.all([
        api.get("/student/me"),
        api.get("/student/joined-subjects"),
      ]);
      setStudent(meRes.data);
      setJoinedSubjects(Array.isArray(subRes.data) ? subRes.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load student dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleJoinSubject = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoining(true);
    try {
      const { data } = await api.post("/student/join-subject", {
        joinCode: joinCode.trim().toUpperCase(),
      });
      toast.success(data.message || "Joined subject!");
      setJoinCode("");
      await fetchDashboardData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to join subject"
      );
    } finally {
      setJoining(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading Student workspace..." />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center">
        <p className="text-zinc-300">Unable to load your student profile.</p>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100 md:flex-row">
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody title="Student Portal">
          <div className="flex flex-1 flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="truncate font-display text-sm font-bold text-white">
                  Student Portal
                </span>
              </div>

              <nav className="space-y-1.5">
                <SidebarItem
                  icon={<BookOpen className="h-5 w-5" />}
                  label="My Subjects"
                  active
                  onClick={() => navigate("/student-dash")}
                />
                <SidebarItem
                  icon={<Video className="h-5 w-5" />}
                  label="Join Meeting"
                  onClick={() => navigate("/student-meetings")}
                />
              </nav>
            </div>

            <SidebarItem
              icon={<LogOut className="h-5 w-5 text-red-400" />}
              label="Sign Out"
              onClick={handleLogout}
              className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
            />
          </div>
        </SidebarBody>
      </Sidebar>

      <main className="flex-1 overflow-y-auto bg-dot-white p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Header */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>
                    {student.department} • {student.class}
                  </span>
                </span>
                <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Welcome, {student.name}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">{student.email}</p>
              </div>

              <ShimmerButton onClick={() => navigate("/student-meetings")}>
                <Video className="h-4 w-4" />
                <span>Join Live Meeting</span>
              </ShimmerButton>
            </div>
          </div>

          {/* Join Subject Bar */}
          <form
            onSubmit={handleJoinSubject}
            className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Have a subject join code from your teacher?
              </label>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Enter 6-character join code (e.g. A1B2C3)"
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-mono text-sm uppercase text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
              />
            </div>
            <ShimmerButton
              type="submit"
              disabled={joining}
              className="sm:mt-5"
            >
              <Plus className="h-4 w-4" />
              <span>{joining ? "Joining..." : "Join Subject"}</span>
            </ShimmerButton>
          </form>

          {/* Enrolled Subjects */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">
              Enrolled Subjects ({joinedSubjects.length})
            </h2>

            {joinedSubjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-10 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-zinc-600" />
                <p className="mt-3 text-sm font-medium text-zinc-300">
                  You haven&apos;t joined any subjects yet.
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Enter a join code above to enroll in a class.
                </p>
              </div>
            ) : (
              <HoverEffect
                items={joinedSubjects}
                renderItem={(sub) => (
                  <div
                    onClick={() => navigate(`/student-subjects/${sub._id}`)}
                    className="flex h-full cursor-pointer flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
                        {sub.className} • {sub.sem}
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold text-white">
                        {sub.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">
                        {sub.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
                      <span>Faculty: {sub.createdBy?.name || "Unknown"}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-indigo-400">
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                )}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default StudentDash;
