import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  GraduationCap,
  LogOut,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Loader from "../Loader";
import { Sidebar, SidebarBody, SidebarItem } from "../ui/sidebar";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import TeacherRequests from "./TeacherRequests";
import ApprovedTeachers from "./ApprovedTeachers";
import StudentRequests from "./StudentRequests";
import AcademicRecords from "./AcademicRecords";

const HODDash = () => {
  const [hodInfo, setHodInfo] = useState(null);
  const [activeTab, setActiveTab] = useState("teachers");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fetchHODProfile = useCallback(async () => {
    try {
      const { data } = await api.get("/hod/profile");
      setHodInfo(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load HOD profile"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHODProfile();
  }, [fetchHODProfile]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading HOD workspace..." />
      </div>
    );
  }

  if (!hodInfo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center">
        <p className="text-zinc-300">Unable to load your HOD profile.</p>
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
        <SidebarBody title="HOD Portal">
          <div className="flex flex-1 flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="truncate font-display text-sm font-bold text-white">
                  HOD Portal
                </span>
              </div>

              <nav className="space-y-1.5">
                <SidebarItem
                  icon={<UserCheck className="h-5 w-5" />}
                  label="Teachers"
                  active={activeTab === "teachers"}
                  onClick={() => setActiveTab("teachers")}
                />
                <SidebarItem
                  icon={<Users className="h-5 w-5" />}
                  label="Students"
                  active={activeTab === "students"}
                  onClick={() => setActiveTab("students")}
                />
                <SidebarItem
                  icon={<BookOpen className="h-5 w-5" />}
                  label="Academic Records"
                  active={activeTab === "records"}
                  onClick={() => setActiveTab("records")}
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
          {/* Header Banner */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{hodInfo.department} Department</span>
                </span>
                <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  Welcome, {hodInfo.name}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">{hodInfo.email}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "teachers", label: "Teachers" },
                  { id: "students", label: "Students" },
                  { id: "records", label: "Records" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                      activeTab === tab.id
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                        : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Bento Overview */}
          <BentoGrid className="lg:grid-cols-3">
            <BentoGridItem
              title="Faculty Management"
              description="Review pending teacher registrations and verify faculty."
              icon={<UserCheck className="h-5 w-5" />}
              onClick={() => setActiveTab("teachers")}
              className={activeTab === "teachers" ? "border-indigo-500/50" : ""}
            />
            <BentoGridItem
              title="Student Approvals"
              description="Approve incoming students in your department."
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-400" />}
              onClick={() => setActiveTab("students")}
              className={activeTab === "students" ? "border-indigo-500/50" : ""}
            />
            <BentoGridItem
              title="Department Records"
              description="Browse students and subjects by academic year."
              icon={<BookOpen className="h-5 w-5 text-cyan-400" />}
              onClick={() => setActiveTab("records")}
              className={activeTab === "records" ? "border-indigo-500/50" : ""}
            />
          </BentoGrid>

          {/* Active View */}
          {activeTab === "teachers" && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <TeacherRequests
                refreshKey={refreshKey}
                onActionComplete={triggerRefresh}
              />
              <ApprovedTeachers refreshKey={refreshKey} />
            </div>
          )}

          {activeTab === "students" && (
            <StudentRequests
              refreshKey={refreshKey}
              onActionComplete={triggerRefresh}
            />
          )}

          {activeTab === "records" && (
            <AcademicRecords department={hodInfo.department} />
          )}
        </div>
      </main>
    </div>
  );
};

export default HODDash;
