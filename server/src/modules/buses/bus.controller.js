import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as busService from './bus.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await busService.create(req.schoolId, req.body));
});

export const list = asyncHandler(async (req, res) => {
  return success(res, await busService.list(req.schoolId, req.query));
});

export const getById = asyncHandler(async (req, res) => {
  return success(res, await busService.getById(req.schoolId, req.params.id));
});

export const update = asyncHandler(async (req, res) => {
  return success(res, await busService.update(req.schoolId, req.params.id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  await busService.remove(req.schoolId, req.params.id);
  return success(res, null, 'Bus deleted');
});

export const assign = asyncHandler(async (req, res) => {
  return success(res, await busService.assign(req.schoolId, req.params.id, req.body));
});