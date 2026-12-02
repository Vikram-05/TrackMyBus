import { create } from 'zustand';

export const useTripStore = create((set) => ({
  activeTrip: null,
  setActiveTrip: (trip) => set({ activeTrip: trip }),
  clearTrip: () => set({ activeTrip: null }),
}));