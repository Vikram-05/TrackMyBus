import { success } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as locationService from './location.service.js';

export const myBus = asyncHandler(async (req, res) => {
  return success(res, await locationService.getMyBusForParent(req.user.id, req.user.schoolId));
});

export const history = asyncHandler(async (req, res) => {
  return success(res, await locationService.locationHistory(req.params.tripId, req.query));
});