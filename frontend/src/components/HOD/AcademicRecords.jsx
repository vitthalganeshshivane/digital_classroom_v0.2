import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Users } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { YEARS } from "../../constants/departments";

const AcademicRecords = ({ department }) => {
  const [year, setYear] = useState("1st Year");
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecords = useCallback(async () => {
    if (!department) return;
    setLoading(true);
    try {
      const { data } = await api.get("/hod/records", {
        params: { year, branch: department },
      });
      setStudents(data.students || []);
      setSubjects(data.subjects || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch academic records"
      );
    } finally {
      setLoading(false);
    }
  }, [year, department]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return (
    <section className="space-y-6 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Academic Records — {department}
          </h2>
          <p className="text-xs text-zinc-400">
            Filter enrolled students and active subjects by academic year.
          </p>
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="h-10 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
        >
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading records...</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Students */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Users className="h-4 w-4 text-indigo-400" />
              <span>Students ({students.length})</span>
            </div>
            {students.length === 0 ? (
              <p className="text-xs text-zinc-500">No students in {year}.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {students.map((s) => (
                      <tr key={s._id}>
                        <td className="py-2.5 pr-3 font-medium text-zinc-100">
                          {s.name}
                        </td>
                        <td className="py-2.5 pr-3 text-zinc-400">{s.email}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              s.isVerified
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {s.isVerified ? "Verified" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Subjects */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <span>Subjects ({subjects.length})</span>
            </div>
            {subjects.length === 0 ? (
              <p className="text-xs text-zinc-500">No subjects in {year}.</p>
            ) : (
              <div className="space-y-2.5">
                {subjects.map((sub) => (
                  <Link
                    key={sub._id}
                    to={`/subjectpage/${sub._id}`}
                    className="block rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-3 transition hover:border-indigo-500/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-zinc-100">{sub.name}</p>
                      <span className="rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                        {sub.sem}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      Faculty: {sub.createdBy?.name || "Unknown"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default AcademicRecords;
