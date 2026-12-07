import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  MessageSquare,
  Send,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../Loader";
import { ShimmerButton } from "../ui/moving-border";

const AnnouncementDetails = () => {
  const { announcementId } = useParams();
  const navigate = useNavigate();

  const [announcement, setAnnouncement] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      const [annRes, commRes] = await Promise.all([
        api.get(`/announcements/single/${announcementId}`),
        api.get(`/comments/${announcementId}`),
      ]);
      setAnnouncement(annRes.data);
      setComments(Array.isArray(commRes.data) ? commRes.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load announcement"
      );
    } finally {
      setLoading(false);
    }
  }, [announcementId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setPosting(true);
    try {
      const { data } = await api.post(`/comments/${announcementId}`, {
        text: commentText.trim(),
      });
      if (data.newComment) {
        setComments((prev) => [...prev, data.newComment]);
      } else {
        await fetchDetails();
      }
      setCommentText("");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to post comment"
      );
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <Loader label="Loading discussion..." />
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6">
        <p className="text-zinc-300">Announcement not found.</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 bg-dot-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <article className="rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-6 backdrop-blur-md space-y-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {announcement.title}
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              {new Date(announcement.timestamp).toLocaleString()}
            </p>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
            {announcement.content}
          </p>

          {(announcement.attachments || announcement.link) && (
            <div className="flex flex-wrap gap-3 pt-2">
              {announcement.attachments && (
                <a
                  href={announcement.attachments}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-indigo-300 hover:border-indigo-500/40"
                >
                  <FileText className="h-4 w-4" />
                  <span>View Attachment</span>
                </a>
              )}
              {announcement.link && (
                <a
                  href={announcement.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:border-cyan-500/40"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open Reference Link</span>
                </a>
              )}
            </div>
          )}
        </article>

        <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-6 backdrop-blur-md space-y-5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-indigo-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Comments ({comments.length})
            </h2>
          </div>

          <form
            onSubmit={handleAddComment}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment or question..."
              className="h-11 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
            />
            <ShimmerButton type="submit" disabled={posting}>
              <Send className="h-4 w-4" />
              <span>{posting ? "Sending..." : "Post"}</span>
            </ShimmerButton>
          </form>

          <div className="space-y-3">
            {comments.length === 0 ? (
              <p className="text-center text-sm text-zinc-500 py-4">
                No comments yet. Start the discussion!
              </p>
            ) : (
              comments.map((c) => (
                <div
                  key={c._id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-100">
                        {c.user?.name || "User"}
                      </span>
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-300">
                        {c.user?.role || c.userRole}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-500">
                      {new Date(c.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">{c.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AnnouncementDetails;
