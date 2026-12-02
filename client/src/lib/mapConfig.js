export const MAP_STYLE = 'mapbox://styles/mapbox/light-v11';

export const MAP_DEFAULTS = {
  center: [78.4867, 17.385],   // Hyderabad
  zoom: 13,
  pitch: 0,
  bearing: 0,
};

export function createBusMarkerElement() {
  const el = document.createElement('div');
  el.className = 'bus-marker';
  el.innerHTML = `
    <div class="relative w-10 h-10">
      <div class="absolute inset-0 rounded-full bg-teal-500/30 animate-ping"></div>
      <div class="relative w-10 h-10 rounded-full bg-teal-600 grid place-items-center shadow-lg border-2 border-white">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8c0 .4.1.8.2 1.2.3 1.1.8 2.8.8 2.8h3"/>
          <circle cx="7" cy="18" r="2"/>
          <circle cx="17" cy="18" r="2"/>
        </svg>
      </div>
    </div>`;
  return el;
}