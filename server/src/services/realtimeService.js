// server/src/services/realtimeService.js
let ioInstance = null;

export function setIO(io) {
  ioInstance = io;
}

export function broadcastMatchScore(matchData) {
  if (ioInstance) {
    ioInstance.emit('match:score-updated', matchData);
  }
}

export function broadcastStandings(standingsData) {
  if (ioInstance) {
    ioInstance.emit('standings:updated', standingsData);
  }
}

export function broadcastMatchStatus(matchData) {
  if (ioInstance) {
    ioInstance.emit('match:status-changed', matchData);
  }
}