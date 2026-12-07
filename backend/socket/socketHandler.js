const jwt = require("jsonwebtoken");

const usersByMeeting = {}; // meetingId -> Set of socket.ids
const socketToMeeting = {}; // socket.id -> meetingId

const parseCookies = (cookieHeader = "") => {
  return cookieHeader.split(";").reduce((acc, part) => {
    const [key, ...val] = part.trim().split("=");
    if (key) acc[key] = decodeURIComponent(val.join("="));
    return acc;
  }, {});
};

module.exports = (io) => {
  io.use((socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = authToken || cookies.token;

      if (!token) {
        return next(new Error("Unauthorized: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch {
      next(new Error("Unauthorized: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join-meeting", ({ meetingId }) => {
      if (!meetingId || typeof meetingId !== "string") {
        return socket.emit("error", "Invalid meetingId");
      }

      if (!usersByMeeting[meetingId]) {
        usersByMeeting[meetingId] = new Set();
      }
      usersByMeeting[meetingId].add(socket.id);
      socketToMeeting[socket.id] = meetingId;

      socket.join(meetingId);

      const otherUsers = Array.from(usersByMeeting[meetingId]).filter(
        (id) => id !== socket.id
      );
      socket.emit("all-users", otherUsers);
    });

    socket.on("sending-signal", ({ userToSignal, signal, callerId }) => {
      if (!userToSignal || !io.sockets.sockets.get(userToSignal)) {
        return socket.emit("error", "User to signal not found");
      }
      io.to(userToSignal).emit("user-joined", {
        signal,
        callerId: callerId || socket.id,
      });
    });

    socket.on("returning-signal", ({ callerId, signal }) => {
      if (!callerId || !io.sockets.sockets.get(callerId)) {
        return socket.emit("error", "Caller not found");
      }
      io.to(callerId).emit("receiving-returned-signal", {
        signal,
        id: socket.id,
      });
    });

    socket.on("send-message", ({ meetingId, user, text }) => {
      if (!meetingId || !text || typeof text !== "string" || !text.trim()) {
        return;
      }
      io.to(meetingId).emit("receive-message", {
        user: user || "Participant",
        text: text.trim(),
        senderId: socket.id,
        timestamp: new Date().toISOString(),
      });
    });

    const handleLeave = (meetingId) => {
      if (!meetingId) return;
      if (usersByMeeting[meetingId]) {
        usersByMeeting[meetingId].delete(socket.id);
        if (usersByMeeting[meetingId].size === 0) {
          delete usersByMeeting[meetingId];
        }
      }
      socket.leave(meetingId);
      socket.to(meetingId).emit("user-disconnected", socket.id);
      delete socketToMeeting[socket.id];
    };

    socket.on("leave-meeting", ({ meetingId }) => {
      handleLeave(meetingId || socketToMeeting[socket.id]);
    });

    socket.on("disconnect", () => {
      handleLeave(socketToMeeting[socket.id]);
    });
  });
};
