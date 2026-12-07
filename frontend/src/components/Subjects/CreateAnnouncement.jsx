import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Paperclip, Send } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { CardSpotlight } from "../ui/card-spotlight";
import { ShimmerButton } from "../ui/moving-border";

const CreateAnnouncement = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("content", content.trim());
      if (link.trim()) formData.append("link", link.trim());
      if (file) formData.append("file", file);

      await api.post(`/announcements/${subjectId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Announcement created!");
      setTitle("");
      setContent("");
      setLink("");
      setFile(null);
      navigate(`/subjectpage/${subjectId}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create announcement"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 bg-grid-white px-4 py-10">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={() => navigate(`/subjectpage/${subjectId}`)}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Subject</span>
        </button>

        <CardSpotlight className="p-6 sm:p-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-white">
            Create Announcement
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            />
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Announcement details..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            />
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="Optional reference link (https://...)"
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-xs text-zinc-300">
              <Paperclip className="h-4 w-4 text-indigo-400" />
              <span className="truncate">
                {file ? file.name : "Attach file (optional)"}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <ShimmerButton type="submit" disabled={loading} className="w-full">
              <Send className="h-4 w-4" />
              <span>{loading ? "Posting..." : "Post Announcement"}</span>
            </ShimmerButton>
          </form>
        </CardSpotlight>
      </div>
    </div>
  );
};

export default CreateAnnouncement;
