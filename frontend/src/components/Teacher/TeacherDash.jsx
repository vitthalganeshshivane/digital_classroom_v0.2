import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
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
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import { ShimmerButton } from "../ui/moving-border";
import SubjectsList from "../Subjects/SubjectsList";

const TeacherDash = () => {
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fetchTeacherInfo = useCallback(async () => {
    try {
      const { data } = await api.get("/teacher/profile");
      setTeacherInfo(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load teacher profile"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeacherInfo();
  }, [fetchTeacherInfo]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading Teacher workspace..." />
      </div>
    );
  }

  if (!teacherInfo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center">
        <p className="text-zinc-300">Unable to load your teacher profile.</p>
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
        <SidebarBody title="Faculty Portal">
          <div className="flex flex-1 flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="truncate font-display text-sm font-bold text-white">
                  Faculty Portal
                </span>
              </div>

              <nav className="space-y-1.5">
                <SidebarItem
                  icon={<BookOpen className="h-5 w-5" />}
                  label="My Subjects"
                  active
                  onClick={() => navigate("/teacher-dash")}
                />
                <SidebarItem
                  icon={<Plus className="h-5 w-5" />}
                  label="Create Subject"
                  onClick={() => navigate("/create-subject")}
                />
                <SidebarItem
                  icon={<Video className="h-5 w-5" />}
                  label="Live Meetings"
                  onClick={() => navigate("/teacher-meetings")}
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
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{teacherInfo.department} Faculty</span>
                </span>
                <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Welcome, {teacherInfo.name}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  {teacherInfo.email}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/teacher-meetings")}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-sm font-semibold text-zinc-200 transition hover:border-indigo-500/40 hover:bg-zinc-900"
                >
                  <Video className="h-4 w-4 text-cyan-400" />
                  <span>Host Meeting</span>
                </button>
                <ShimmerButton onClick={() => navigate("/create-subject")}>
                  <Plus className="h-4 w-4" />
                  <span>New Subject</span>
                </ShimmerButton>
              </div>
            </div>
          </div>

          <BentoGrid className="lg:grid-cols-2">
            <BentoGridItem
              title="Create a New Subject"
              description="Generate a join code for your class and start posting materials."
              icon={<Plus className="h-5 w-5" />}
              onClick={() => navigate("/create-subject")}
            />
            <BentoGridItem
              title="Start a Live Video Lecture"
              description="Launch a real-time classroom meeting with integrated chat."
              icon={<Video className="h-5 w-5 text-cyan-400" />}
              onClick={() => navigate("/teacher-meetings")}
            />
          </BentoGrid>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                Your Subjects
              </h2>
            </div>
            <SubjectsList teacherId={teacherInfo._id} />
          </section>
        </div>
      </main>
    </div>
  );
};

export default TeacherDash;
