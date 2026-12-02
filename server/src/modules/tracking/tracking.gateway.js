import { updateLocationSchema } from './tracking.validation.js';
import * as locationService from './location.service.js';
import { EVENTS } from '../../sockets/events.js';
import { logger } from '../../config/logger.js';

export function registerTrackingHandlers(io, socket) {
  console.log('🎧 [tracking] listener attached for socket:', socket.id, 'user:', socket.user);

  // Catch ANY event for debugging
  socket.onAny((event, ...args) => {
    console.log(`📨 [socket] event "${event}":`, args[0]);
  });

  socket.on(EVENTS.LOCATION_UPDATE, async (payload) => {
    console.log('📍 [tracking] LOCATION_UPDATE received:', payload);
    try {
      if (socket.user.role !== 'DRIVER') {
        console.warn('⛔ [tracking] not a driver:', socket.user.role);
        return;
      }
      const { value, error } = updateLocationSchema.validate(
        { ...payload, tripId: payload.tripId },
        { stripUnknown: true }
      );
      if (error) {
        console.error('❌ [tracking] validation failed:', error.message);
        return socket.emit(EVENTS.ERROR, { message: error.message });
      }
      await locationService.recordLocation({
        driverId: socket.user.id,
        schoolId: socket.user.schoolId,
        tripId: payload.tripId,
        ...value,
      });
      console.log('✅ [tracking] location saved to DB');
    } catch (err) {
      console.error('❌ [tracking] failed:', err.message);
      socket.emit(EVENTS.ERROR, { message: err.message });
    }
  });
}