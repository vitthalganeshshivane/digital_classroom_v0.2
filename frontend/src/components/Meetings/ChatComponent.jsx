import React, { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import socket from "./socket";

const ChatComponent = ({ meetingId, userName = "Participant" }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    const handleReceive = (data) => {
      setMessages((prev) => [...prev, data]);
    };

    socket.on("receive-message", handleReceive);
    return () => {
      socket.off("receive-message", handleReceive);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !meetingId) return;
    socket.emit("send-message", {
      meetingId,
      user: userName,
      text: message.trim(),
    });
    setMessage("");
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-900/90 backdrop-blur-md">
      <div className="border-b border-zinc-800 px-4 py-3">
        <h3 className="font-display text-sm font-bold text-white">
          Classroom Chat
        </h3>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-zinc-500 py-6">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={`${msg.timestamp || idx}-${idx}`}
              className="rounded-xl border border-zinc-800/80 bg-zinc-950/80 p-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-indigo-300">
                  {msg.user}
                </span>
                {msg.timestamp && (
                  <span className="text-[10px] text-zinc-500">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
              <p className="mt-1 text-zinc-200">{msg.text}</p>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={sendMessage}
        className="flex items-center gap-2 border-t border-zinc-800 p-3"
      >
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          className="h-10 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

export default ChatComponent;
