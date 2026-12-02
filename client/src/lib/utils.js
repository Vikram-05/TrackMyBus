export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatTime(date) {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function initials(name = '') {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

export function formatNumber(n) {
  return new Intl.NumberFormat('en-IN').format(n);
}