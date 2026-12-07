import React, { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import ApproveButton from "./ApproveButton";
import DeleteButton from "../DeleteButton";

const TeacherRequests = ({ refreshKey, onActionComplete }) => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchPendingTeachers = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/hod/teachers/pending");
        if (active) setTeachers(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load teacher requests"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPendingTeachers();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleReject = async (teacherId) => {
    try {
      await api.delete(`/hod/teachers/reject/${teacherId}`);
      toast.success("Teacher request rejected");
      onActionComplete?.();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to reject teacher"
      );
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UserPlus className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Pending Teacher Requests
          </h2>
        </div>
        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
          {teachers.length}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading requests...</p>
      ) : teachers.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
          No pending teacher requests.
        </p>
      ) : (
        <div className="space-y-3">
          {teachers.map((teacher) => (
            <div
              key={teacher._id}
              className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-zinc-100">
                  {teacher.name}
                </p>
                <p className="truncate text-xs text-zinc-400">{teacher.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ApproveButton
                  teacherId={teacher._id}
                  onApproved={onActionComplete}
                />
                <DeleteButton
                  label="Reject"
                  confirmMessage={`Reject and remove ${teacher.name}?`}
                  onConfirm={() => handleReject(teacher._id)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default TeacherRequests;
