import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Copy, Users } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { HoverEffect } from "../ui/card-hover-effect";

const SubjectsList = ({ teacherId }) => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get("/subjects", {
          params: teacherId ? { teacherId } : undefined,
        });
        if (active) setSubjects(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load subjects"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSubjects();
    return () => {
      active = false;
    };
  }, [teacherId]);

  const handleCopyCode = (e, code) => {
    e.stopPropagation();
    if (!code) return;
    navigator.clipboard.writeText(code);
    toast.success(`Join code ${code} copied!`);
  };

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading subjects...</p>;
  }

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-10 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-zinc-600" />
        <p className="mt-3 text-sm font-medium text-zinc-300">
          No subjects created yet.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Click &ldquo;New Subject&rdquo; above to create your first classroom.
        </p>
      </div>
    );
  }

  return (
    <HoverEffect
      items={subjects}
      renderItem={(subject) => (
        <div
          onClick={() => navigate(`/subjectpage/${subject._id}`)}
          className="flex h-full cursor-pointer flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
                {subject.className} • {subject.sem || subject.semester}
              </span>
              {subject.joinCode && (
                <button
                  type="button"
                  onClick={(e) => handleCopyCode(e, subject.joinCode)}
                  title="Copy Join Code"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-500/40"
                >
                  <span>{subject.joinCode}</span>
                  <Copy className="h-3 w-3" />
                </button>
              )}
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-white">
              {subject.name}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
              {subject.description}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-zinc-500" />
              <span>{subject.studentsCount ?? 0} students</span>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-400">
              <span>Open</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      )}
    />
  );
};

export default SubjectsList;
