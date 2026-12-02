import { ApiError } from '../../utils/ApiError.js';

const ALLOWED = {
  NOT_STARTED: ['ACTIVE'],
  ACTIVE: ['ENDED'],
  ENDED: [],
};

export function assertTransition(current, next) {
  if (!ALLOWED[current]?.includes(next)) {
    throw ApiError.badRequest(`Invalid state transition: ${current} → ${next}`);
  }
}