import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as schoolService from './school.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await schoolService.createSchool(req.body));
});

export const getById = asyncHandler(async (req, res) => {
  return success(res, await schoolService.getSchool(req.params.id));
});

export const update = asyncHandler(async (req, res) => {
  return success(res, await schoolService.updateSchool(req.params.id, req.body));
});

export const publicByCode = asyncHandler(async (req, res) => {
  return success(res, await schoolService.getPublicSchoolByCode(req.params.code));
});