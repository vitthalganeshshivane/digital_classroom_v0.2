import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Video } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { BackgroundBeams } from "../ui/background-beams";
import { CardSpotlight } from "../ui/card-spotlight";
import { ShimmerButton } from "../ui/moving-border";

const TeacherMeetingsPage = () => {
  const [title, setTitle] = useState("Live Classroom Lecture");
  const [meeting, setMeeting] = useState(null);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post("/meetings/create", {
        title: title.trim() || "Live Classroom Lecture",
      });
      setMeeting({
        meetingId: data.meetingId,
        meetingCode: data.meetingCode,
      });
      toast.success("Meeting created!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create meeting"
      );
    } finally {
      setCreating(false);
    }
  };

  const copyText = (val, label) => {
    navigator.clipboard.writeText(val);
    toast.success(`${label} copied!`);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 bg-grid-white px-4 py-10">
      <BackgroundBeams />
      <div className="relative z-10 w-full max-w-lg">
        <button
          type="button"
          onClick={() => navigate("/teacher-dash")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <CardSpotlight className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Host a Live Meeting
              </h1>
              <p className="text-xs text-zinc-400">
                Create a room and share the meeting code with your students.
              </p>
            </div>
          </div>

          {!meeting ? (
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Session Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Week 4 — Operating Systems"
                  className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 outline-none focus:border-indigo-500"
                />
              </div>

              <ShimmerButton
                type="submit"
                disabled={creating}
                className="w-full"
              >
                <Video className="h-4 w-4" />
                <span>{creating ? "Creating Room..." : "Create Meeting Room"}</span>
              </ShimmerButton>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Shareable Meeting Code
                    </p>
                    <p className="font-mono text-xl font-bold text-cyan-300">
                      {meeting.meetingCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(meeting.meetingCode, "Meeting code")
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-cyan-500/40"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                </div>

                <div className="border-t border-zinc-800/80 pt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Meeting ID
                    </p>
                    <p className="truncate font-mono text-xs text-zinc-400">
                      {meeting.meetingId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(meeting.meetingId, "Meeting ID")}
                    className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300"
                  >
                    Copy ID
                  </button>
                </div>
              </div>

              <ShimmerButton
                onClick={() => navigate(`/video-call/${meeting.meetingId}`)}
                className="w-full"
              >
                <Video className="h-4 w-4" />
                <span>Start & Join Call</span>
              </ShimmerButton>
            </div>
          )}
        </CardSpotlight>
      </div>
    </div>
  );
};

export default TeacherMeetingsPage;
