import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as driverService from './driver.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await driverService.createDriver(req.schoolId, req.body));
});
export const list = asyncHandler(async (req, res) => {
  return success(res, await driverService.listDrivers(req.schoolId));
});
export const getById = asyncHandler(async (req, res) => {
  return success(res, await driverService.getDriver(req.schoolId, req.params.id));
});
export const update = asyncHandler(async (req, res) => {
  return success(res, await driverService.updateDriver(req.schoolId, req.params.id, req.body));
});

export const myBus = asyncHandler(async (req, res) => {
  const { Bus } = await import('../../models/index.js');
  const bus = await Bus.findOne({ driverId: req.user.id }).select('number routeId');
  return success(res, bus || null);
});