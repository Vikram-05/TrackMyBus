import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as routeService from './route.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await routeService.create(req.schoolId, req.body));
});
export const list = asyncHandler(async (req, res) => {
  return success(res, await routeService.list(req.schoolId));
});
export const getById = asyncHandler(async (req, res) => {
  return success(res, await routeService.getById(req.schoolId, req.params.id));
});
export const update = asyncHandler(async (req, res) => {
  return success(res, await routeService.update(req.schoolId, req.params.id, req.body));
});
export const remove = asyncHandler(async (req, res) => {
  await routeService.remove(req.schoolId, req.params.id);
  return success(res, null, 'Route deleted');
});