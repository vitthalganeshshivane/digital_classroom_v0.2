import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import ApproveStudentButton from "./ApproveStudentButton";

const StudentRequests = ({ refreshKey, onActionComplete }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchPendingStudents = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/hod/students/pending");
        if (active) setStudents(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load student requests"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPendingStudents();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-indigo-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Pending Student Requests
          </h2>
        </div>
        <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
          {students.length}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading student requests...</p>
      ) : students.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
          No pending student requests.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {students.map((student) => (
            <div
              key={student._id}
              className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-zinc-100">
                  {student.name}
                </p>
                <p className="truncate text-xs text-zinc-400">{student.email}</p>
                {student.class && (
                  <p className="mt-1 text-[11px] text-indigo-300">
                    {student.class}
                  </p>
                )}
              </div>
              <ApproveStudentButton
                studentId={student._id}
                onApproved={onActionComplete}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default StudentRequests;
