import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Video } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { BackgroundBeams } from "../ui/background-beams";
import { CardSpotlight } from "../ui/card-spotlight";
import { ShimmerButton } from "../ui/moving-border";

const StudentMeetingsPage = () => {
  const [meetingCode, setMeetingCode] = useState("");
  const [joining, setJoining] = useState(false);
  const navigate = useNavigate();

  const handleJoinMeeting = async (e) => {
    e.preventDefault();
    if (!meetingCode.trim()) {
      toast.error("Please enter a valid meeting code or ID");
      return;
    }

    setJoining(true);
    try {
      const { data } = await api.post("/meetings/join", {
        meetingCode: meetingCode.trim(),
      });
      toast.success("Joining classroom...");
      navigate(`/video-call/${data.meetingId}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Meeting not found or ended"
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 bg-grid-white px-4 py-10">
      <BackgroundBeams />
      <div className="relative z-10 w-full max-w-md">
        <button
          type="button"
          onClick={() => navigate("/student-dash")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <CardSpotlight className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-400">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Join Live Meeting
              </h1>
              <p className="text-xs text-zinc-400">
                Enter the 6-character meeting code or full Meeting ID.
              </p>
            </div>
          </div>

          <form onSubmit={handleJoinMeeting} className="space-y-4">
            <input
              type="text"
              required
              value={meetingCode}
              onChange={(e) => setMeetingCode(e.target.value)}
              placeholder="Meeting Code or ID"
              className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 font-mono text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
            />
            <ShimmerButton type="submit" disabled={joining} className="w-full">
              <Video className="h-4 w-4" />
              <span>{joining ? "Connecting..." : "Join Meeting"}</span>
            </ShimmerButton>
          </form>
        </CardSpotlight>
      </div>
    </div>
  );
};

export default StudentMeetingsPage;
