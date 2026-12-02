import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as userService from './user.service.js';

export const getMe = asyncHandler(async (req, res) => {
  return success(res, await userService.getProfile(req.user.id));
});

export const updateMe = asyncHandler(async (req, res) => {
  return success(res, await userService.updateProfile(req.user.id, req.body));
});

export const create = asyncHandler(async (req, res) => {
  return created(res, await userService.createUserByAdmin(req.schoolId, req.body));
});

export const list = asyncHandler(async (req, res) => {
  return success(res, await userService.listUsers(req.schoolId, req.query));
});