import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Peer from "simple-peer";
import {
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Video as VideoIcon,
  VideoOff,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import socket, { connectSocket } from "./socket";
import PeerVideo from "./PeerVideo";
import ChatComponent from "./ChatComponent";

const VideoCall = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [peers, setPeers] = useState([]);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  const userVideoRef = useRef(null);
  const streamRef = useRef(null);
  const peersRef = useRef([]);

  const cleanupCall = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    peersRef.current.forEach(({ peer }) => peer.destroy());
    peersRef.current = [];
    setPeers([]);
    socket.emit("leave-meeting", { meetingId });
  }, [meetingId]);

  useEffect(() => {
    let isMounted = true;
    connectSocket();

    const createPeer = (userToSignal, callerId, stream) => {
      const peer = new Peer({
        initiator: true,
        trickle: false,
        stream,
      });

      peer.on("signal", (signal) => {
        socket.emit("sending-signal", { userToSignal, callerId, signal });
      });

      return peer;
    };

    const addPeer = (incomingSignal, callerId, stream) => {
      const peer = new Peer({
        initiator: false,
        trickle: false,
        stream,
      });

      peer.on("signal", (signal) => {
        socket.emit("returning-signal", { signal, callerId });
      });

      peer.signal(incomingSignal);
      return peer;
    };

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((mediaStream) => {
        if (!isMounted) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        if (userVideoRef.current) {
          userVideoRef.current.srcObject = mediaStream;
        }

        socket.emit("join-meeting", { meetingId });

        const handleAllUsers = (users) => {
          const nextPeers = users.map((userId) => {
            const peer = createPeer(userId, socket.id, mediaStream);
            return { peerId: userId, peer };
          });
          peersRef.current = nextPeers;
          setPeers(nextPeers);
        };

        const handleUserJoined = ({ signal, callerId }) => {
          if (!signal || !callerId) return;
          const existing = peersRef.current.find((p) => p.peerId === callerId);
          if (existing) {
            existing.peer.signal(signal);
            return;
          }
          const peer = addPeer(signal, callerId, mediaStream);
          const entry = { peerId: callerId, peer };
          peersRef.current.push(entry);
          setPeers((prev) => [...prev, entry]);
        };

        const handleReturnedSignal = ({ id, signal }) => {
          const item = peersRef.current.find((p) => p.peerId === id);
          if (item) {
            item.peer.signal(signal);
          }
        };

        const handleUserDisconnected = (peerId) => {
          const item = peersRef.current.find((p) => p.peerId === peerId);
          if (item) item.peer.destroy();
          peersRef.current = peersRef.current.filter((p) => p.peerId !== peerId);
          setPeers((prev) => prev.filter((p) => p.peerId !== peerId));
        };

        const handleMeetingEnded = () => {
          toast.info("The host has ended this meeting.");
          cleanupCall();
          navigate(
            user?.userType === "teacher" ? "/teacher-dash" : "/student-dash"
          );
        };

        socket.on("all-users", handleAllUsers);
        socket.on("user-joined", handleUserJoined);
        socket.on("receiving-returned-signal", handleReturnedSignal);
        socket.on("user-disconnected", handleUserDisconnected);
        socket.on("meeting-ended", handleMeetingEnded);
      })
      .catch(() => {
        toast.error("Could not access camera or microphone.");
      });

    return () => {
      isMounted = false;
      socket.off("all-users");
      socket.off("user-joined");
      socket.off("receiving-returned-signal");
      socket.off("user-disconnected");
      socket.off("meeting-ended");
      cleanupCall();
    };
  }, [meetingId, cleanupCall, navigate, user?.userType]);

  const toggleMic = () => {
    const audioTrack = streamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicEnabled(audioTrack.enabled);
    }
  };

  const toggleCam = () => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCamEnabled(videoTrack.enabled);
    }
  };

  const handleLeave = async () => {
    if (user?.userType === "teacher") {
      await api.put(`/meetings/${meetingId}/end`).catch(() => {});
    }
    cleanupCall();
    navigate(user?.userType === "teacher" ? "/teacher-dash" : "/student-dash");
  };

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="font-display text-base font-bold text-white sm:text-lg">
            Live Classroom
          </h1>
          <p className="truncate font-mono text-xs text-zinc-400">
            Room: {meetingId}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-indigo-500/40"
        >
          <MessageSquare className="h-4 w-4 text-indigo-400" />
          <span>{chatOpen ? "Hide Chat" : "Chat"}</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="relative flex flex-1 overflow-hidden p-4 gap-4">
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-indigo-500/40 bg-zinc-900">
              <video
                ref={userVideoRef}
                muted
                playsInline
                autoPlay
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                {user?.name || "You"} (You)
              </span>
            </div>

            {peers.map((p) => (
              <PeerVideo key={p.peerId} peer={p.peer} />
            ))}
          </div>
        </div>

        {/* Responsive Chat Panel */}
        {chatOpen && (
          <div className="fixed inset-y-16 right-4 z-40 w-[calc(100%-2rem)] max-w-sm lg:static lg:inset-auto lg:w-80">
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
                className="absolute right-3 top-3 z-10 rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-zinc-400 lg:hidden"
              >
                <X className="h-4 w-4" />
              </button>
              <ChatComponent
                meetingId={meetingId}
                userName={user?.name || "Participant"}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <footer className="flex items-center justify-center gap-3 border-t border-zinc-800 bg-zinc-950/90 px-4 py-3.5">
        <button
          type="button"
          onClick={toggleMic}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition ${
            micEnabled
              ? "border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
              : "border-red-500/40 bg-red-500/15 text-red-400"
          }`}
          aria-label="Toggle microphone"
        >
          {micEnabled ? (
            <Mic className="h-5 w-5" />
          ) : (
            <MicOff className="h-5 w-5" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleCam}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition ${
            camEnabled
              ? "border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800"
              : "border-red-500/40 bg-red-500/15 text-red-400"
          }`}
          aria-label="Toggle camera"
        >
          {camEnabled ? (
            <VideoIcon className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleLeave}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-500"
        >
          <PhoneOff className="h-4 w-4" />
          <span>{user?.userType === "teacher" ? "End Meeting" : "Leave"}</span>
        </button>
      </footer>
    </div>
  );
};

export default VideoCall;
