import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as tripService from './trip.service.js';

export const start = asyncHandler(async (req, res) => {
  return created(res, await tripService.startTrip(req.user.id, req.user.schoolId, req.body));
});
export const end = asyncHandler(async (req, res) => {
  return success(res, await tripService.endTrip(req.user.id, req.user.schoolId, req.params.id));
});
export const current = asyncHandler(async (req, res) => {
  return success(res, await tripService.getCurrentTrip(req.user.id, req.user.schoolId));
});
export const active = asyncHandler(async (req, res) => {
  return success(res, await tripService.listActive(req.schoolId));
});
export const list = asyncHandler(async (req, res) => {
  return success(res, await tripService.listTrips(req.schoolId, req.query));
});
export const toggleScan = asyncHandler(async (req, res) => {
  return success(res, await tripService.toggleScan(
    req.user.id, req.user.schoolId, req.params.id, req.body.enabled
  ));
});
export const forParent = asyncHandler(async (req, res) => {
  return success(res, await tripService.getTripForParent(req.user.id, req.params.id));
});