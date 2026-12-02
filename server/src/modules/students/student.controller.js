import { success, created } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as studentService from './student.service.js';

export const create = asyncHandler(async (req, res) => {
  return created(res, await studentService.create(req.schoolId, req.body));
});
export const list = asyncHandler(async (req, res) => {
  return success(res, await studentService.list(req.schoolId, req.query));
});
export const getById = asyncHandler(async (req, res) => {
  return success(res, await studentService.getById(req.schoolId, req.params.id));
});
export const update = asyncHandler(async (req, res) => {
  return success(res, await studentService.update(req.schoolId, req.params.id, req.body));
});
export const remove = asyncHandler(async (req, res) => {
  await studentService.remove(req.schoolId, req.params.id);
  return success(res, null, 'Student deleted');
});
export const linkParent = asyncHandler(async (req, res) => {
  return success(res, await studentService.linkParent(req.schoolId, req.params.id, req.body));
});
export const unlinkParent = asyncHandler(async (req, res) => {
  return success(
    res,
    await studentService.unlinkParent(req.schoolId, req.params.id, req.params.parentId)
  );
});
export const regenerateQr = asyncHandler(async (req, res) => {
  return success(res, await studentService.regenerateQr(req.schoolId, req.params.id));
});