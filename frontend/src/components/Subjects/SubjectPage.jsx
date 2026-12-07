import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  FileText,
  MessageSquare,
  Paperclip,
  Send,
  Users,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Loader from "../Loader";
import DeleteButton from "../DeleteButton";
import { ShimmerButton } from "../ui/moving-border";

const SubjectPage = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [subject, setSubject] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [students, setStudents] = useState([]);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [subRes, annRes] = await Promise.all([
        api.get(`/subjects/${subjectId}`),
        api.get(`/announcements/${subjectId}`),
      ]);
      setSubject(subRes.data);
      setAnnouncements(Array.isArray(annRes.data) ? annRes.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load subject details"
      );
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const isOwnerTeacher =
    user?.userType === "teacher" &&
    subject?.createdBy?._id &&
    user?.id === subject.createdBy._id;

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());
      if (link.trim()) formData.append("link", link.trim());
      if (file) formData.append("file", file);

      await api.post(`/announcements/${subjectId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Announcement posted!");
      setTitle("");
      setContent("");
      setLink("");
      setFile(null);
      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to post announcement"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubject = async () => {
    try {
      await api.delete(`/subjects/${subjectId}`);
      toast.success("Subject deleted");
      navigate("/teacher-dash");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete subject"
      );
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    try {
      await api.delete(`/announcements/${announcementId}`);
      toast.success("Announcement deleted");
      setAnnouncements((prev) => prev.filter((a) => a._id !== announcementId));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete announcement"
      );
    }
  };

  const handleOpenStudents = async () => {
    try {
      const { data } = await api.get(
        `/announcements/joined-students/${subjectId}`
      );
      setStudents(Array.isArray(data) ? data : []);
      setShowStudentsModal(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load enrolled students"
      );
    }
  };

  const copyJoinCode = () => {
    if (!subject?.joinCode) return;
    navigator.clipboard.writeText(subject.joinCode);
    toast.success(`Join code ${subject.joinCode} copied!`);
  };

  const backRoute =
    user?.userType === "hod"
      ? "/hod-dash"
      : user?.userType === "student"
      ? "/student-dash"
      : "/teacher-dash";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading subject stream..." />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-center">
        <p className="text-zinc-300">Subject not found.</p>
        <button
          type="button"
          onClick={() => navigate(backRoute)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 bg-dot-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <button
          type="button"
          onClick={() => navigate(backRoute)}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Subject Header */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-5 backdrop-blur-md sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-300">
                  {subject.department} • {subject.className} • {subject.sem}
                </span>
                {subject.joinCode && (
                  <button
                    type="button"
                    onClick={copyJoinCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                  >
                    <span>Code: {subject.joinCode}</span>
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {subject.name}
              </h1>
              <p className="text-sm text-zinc-400">{subject.description}</p>
              <p className="text-xs text-zinc-500">
                Faculty: {subject.createdBy?.name || "Unknown"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleOpenStudents}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-indigo-500/40"
              >
                <Users className="h-4 w-4 text-indigo-400" />
                <span>Enrolled Students</span>
              </button>

              {isOwnerTeacher && (
                <DeleteButton
                  label="Delete Subject"
                  confirmMessage="Delete this subject and all of its announcements and comments?"
                  onConfirm={handleDeleteSubject}
                />
              )}
            </div>
          </div>
        </div>

        {/* Teacher Announcement Composer */}
        {isOwnerTeacher && (
          <form
            onSubmit={handleCreateAnnouncement}
            className="rounded-2xl border border-zinc-800/80 bg-zinc-900/75 p-5 backdrop-blur-md space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              Post an Announcement
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement title"
                className="h-11 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
              />
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="Optional reference URL (https://...)"
                className="h-11 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
              />
            </div>

            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write instructions, assignment details, or updates..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:border-zinc-700">
                <Paperclip className="h-4 w-4 text-indigo-400" />
                <span className="truncate max-w-[220px]">
                  {file ? file.name : "Attach file (PDF, image, doc, mp4)"}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>

              <ShimmerButton type="submit" disabled={submitting}>
                <Send className="h-4 w-4" />
                <span>{submitting ? "Posting..." : "Post Announcement"}</span>
              </ShimmerButton>
            </div>
          </form>
        )}

        {/* Announcements Stream */}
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
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold text-white">
                        {ann.title}
                      </h3>
                      <p className="text-xs text-zinc-500">
                        {new Date(ann.timestamp).toLocaleString()}
                      </p>
                    </div>
                    {isOwnerTeacher && (
                      <DeleteButton
                        label="Delete"
                        confirmMessage="Delete this announcement?"
                        onConfirm={() => handleDeleteAnnouncement(ann._id)}
                      />
                    )}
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
                      <span>Discussion & Comments</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Enrolled Students Modal */}
      {showStudentsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Enrolled Students ({students.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowStudentsModal(false)}
                className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {students.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No students have joined this subject yet.
              </p>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {students.map((s) => (
                  <div
                    key={s._id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <p className="text-sm font-semibold text-zinc-100">
                      {s.name}
                    </p>
                    <p className="text-xs text-zinc-400">{s.email}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectPage;
