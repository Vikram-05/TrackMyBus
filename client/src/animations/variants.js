import { EASE_OUT } from './transitions';

export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: EASE_OUT } },
};

export const listContainer = {
  animate: { transition: { staggerChildren: 0.05 } },
};

export const listItem = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
};

export const modalVariants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15 } },
};

export const sheetVariants = {
  initial: { y: '100%' },
  animate: { y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
  exit: { y: '100%', transition: { duration: 0.25, ease: EASE_OUT } },
};

export const backdropVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};