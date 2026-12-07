import React, { useEffect, useRef } from "react";

const PeerVideo = ({ peer }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const handleStream = (remoteStream) => {
      if (videoRef.current) {
        videoRef.current.srcObject = remoteStream;
      }
    };

    peer.on("stream", handleStream);
    return () => {
      peer.off("stream", handleStream);
    };
  }, [peer]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      <video
        ref={videoRef}
        playsInline
        autoPlay
        className="h-full w-full object-cover"
      />
      <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-zinc-200 backdrop-blur-md">
        Participant
      </span>
    </div>
  );
};

export default PeerVideo;
