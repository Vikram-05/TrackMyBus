import { success } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as reports from './reports.service.js';

export const summary = asyncHandler(async (req, res) => {
  return success(res, await reports.summary(req.schoolId));
});

export const attendance = asyncHandler(async (req, res) => {
  return success(res, await reports.attendanceChart(req.schoolId, req.query.range));
});