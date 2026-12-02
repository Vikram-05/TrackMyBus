export const EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  JOIN_TRIP: 'join:trip',
  LEAVE_TRIP: 'leave:trip',
  LOCATION_UPDATE: 'location:update',
  TRIP_STARTED: 'trip:started',
  TRIP_ENDED: 'trip:ended',
  ATTENDANCE_UPDATE: 'attendance:update',
  ERROR: 'error',
};

export const room = {
  trip: (id) => `trip:${id}`,
  bus: (id) => `bus:${id}`,
  user: (id) => `user:${id}`,
};