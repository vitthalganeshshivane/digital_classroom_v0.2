import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  MessageSquare,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../Loader";

const StudentSubjects = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchAll = async () => {
      try {
        const [subRes, annRes] = await Promise.all([
          api.get(`/subjects/${subjectId}`),
          api.get(`/announcements/${subjectId}`),
        ]);
        if (active) {
          setSubject(subRes.data);
          setAnnouncements(Array.isArray(annRes.data) ? annRes.data : []);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load subject"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAll();
    return () => {
      active = false;
    };
  }, [subjectId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading subject stream..." />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6">
        <p className="text-zinc-300">Subject not found.</p>
        <button
          type="button"
          onClick={() => navigate("/student-dash")}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 bg-dot-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <button
          type="button"
          onClick={() => navigate("/student-dash")}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-6 backdrop-blur-md">
          <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-300">
            {subject.department} • {subject.className} • {subject.sem}
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
            {subject.name}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">{subject.description}</p>
          <p className="mt-2 text-xs text-zinc-500">
            Faculty: {subject.createdBy?.name || "Unknown"}
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            Announcements ({announcements.length})
          </h2>

          {announcements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-10 text-center text-sm text-zinc-500">
              No announcements posted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((ann) => (
                <article
                  key={ann._id}
                  className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-5 backdrop-blur-md space-y-3"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {new Date(ann.timestamp).toLocaleString()}
                    </p>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {ann.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {ann.attachments && (
                      <a
                        href={ann.attachments}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:border-indigo-500/40"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>View Attachment</span>
                      </a>
                    )}

                    {ann.link && (
                      <a
                        href={ann.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-500/40"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open Link</span>
                      </a>
                    )}

                    <Link
                      to={`/announcement/${ann._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>View Comments</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default StudentSubjects;
