const { Server } = require("socket.io");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*"
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

     const { userId, partnerId } = socket.handshake.query || {};
     if (userId) {
       socket.join(`user_${userId}`);
     }
     if (partnerId) {
       socket.join(`partner_${partnerId}`);
     }

    socket.on("joinUserRoom", (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on("joinPartnerRoom", (partnerId) => {
      socket.join(`partner_${partnerId}`);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });
}

function getIO() {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
}

module.exports = {
  initSocket,
  getIO
};

