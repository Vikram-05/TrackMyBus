import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as parentService from './parent.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await parentService.createParent(req.schoolId, req.body));
});
export const list = asyncHandler(async (req, res) => {
  return success(res, await parentService.listParents(req.schoolId));
});
export const getChildren = asyncHandler(async (req, res) => {
  return success(res, await parentService.getParentChildren(req.schoolId, req.params.id));
});
export const linkStudent = asyncHandler(async (req, res) => {
  return success(res, await parentService.linkStudent(req.params.id, req.body));
});
export const myChildren = asyncHandler(async (req, res) => {
  return success(res, await parentService.getParentChildren(req.user.schoolId, req.user.id));
});