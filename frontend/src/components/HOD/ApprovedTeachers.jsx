import React, { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const ApprovedTeachers = ({ refreshKey }) => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchApproved = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/hod/teachers/approved");
        if (active) setTeachers(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load approved teachers"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchApproved();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UserCheck className="h-5 w-5 text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Approved Faculty
          </h2>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
          {teachers.length}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading faculty...</p>
      ) : teachers.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
          No approved teachers yet.
        </p>
      ) : (
        <div className="space-y-3">
          {teachers.map((teacher) => (
            <div
              key={teacher._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-zinc-100">
                  {teacher.name}
                </p>
                <p className="truncate text-xs text-zinc-400">{teacher.email}</p>
              </div>
              <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                Verified
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ApprovedTeachers;
