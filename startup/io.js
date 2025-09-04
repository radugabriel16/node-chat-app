const logger = require('../logger');

const roomsUsers = new Map();
let ioRef = null;

function emitUsers(rid) {
  const list = Array.from(roomsUsers.get(rid) || []);
  ioRef.to(rid).emit('room-users', list);
}

function activeCount(rid){
  const s = roomsUsers.get(rid);
  return s ? s.size : 0;
}

function emitRoomActive(rid){
  if (!ioRef)
    return;
  ioRef.to('chat-menu').emit('room-active', { roomId: rid, count: activeCount(rid) });
}

function init(io) {
  ioRef = io;

  io.on('connection', (socket) => {
    socket.on('menu-watch', () => {
      socket.join('chat-menu');

      // Sending snapshot
      const snapshot = [...roomsUsers.keys()].map(rid => ({
        roomId: rid,
        count: activeCount(rid),
      }));

      socket.emit('menu-snapshot', snapshot);
    });

    socket.on('join-room', ({ roomId, username, roomName }) => {
      const rid = String(roomId);
      socket.join(rid);
      socket.data.rid = rid;
      socket.data.username = username;

      let set = roomsUsers.get(rid);
      if (!set) { set = new Set(); roomsUsers.set(rid, set); }
      set.add(username);

      emitUsers(rid);
      emitRoomActive(rid);
      logger.info(`User ${username} joined room: ${roomName}`);
    });

    socket.on('disconnect', () => {
      const rid = socket.data?.rid;
      const username = socket.data?.username;
      if (!rid || !username) return;

      const set = roomsUsers.get(rid);
      if (set) {
        set.delete(username);
        if (set.size === 0) roomsUsers.delete(rid);
        emitUsers(rid);
        emitRoomActive(rid);
      }
    });
  });
}

function emitNewMessage(roomId, payload) {
  if (!ioRef) {
    throw new Error('FATAL ERROR: io not initialized');
  }
  ioRef.to(String(roomId)).emit('new-message', payload);
}

function emitDeleteMessage(roomId, payload) {
  if (!ioRef) {
    throw new Error('FATAL ERROR: io not initialized');
  }
  ioRef.to(String(roomId)).emit('delete-message', payload);
}

function emitEditMessage(roomId, payload) {
  if (!ioRef) {
    throw new Error('FATAL ERROR: io not initialized');
  }
  ioRef.to(String(roomId)).emit('edit-message', payload);
}

function emitRoomLastMessage(rid, dateToISO, preview) {
  if (!ioRef)
    return;
  ioRef.to('chat-menu').emit('room-last', {
    roomId: String(rid),
    at: dateToISO,
    text: preview || null
  });
}

function emitRoomRemoved(rid) {
  if (!ioRef)
    return;
  ioRef.to('chat-menu').emit('room-removed', { roomId: String(rid) });
}

function emitRoomCreated(payload){
  if (!ioRef)
    return;
  ioRef.to('chat-menu').emit('room-created', payload);
}

module.exports = { init, emitNewMessage, emitDeleteMessage, emitEditMessage, emitRoomLastMessage, emitRoomRemoved,
  emitRoomCreated };