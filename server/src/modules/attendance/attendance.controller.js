import { success } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as attendanceService from './attendance.service.js';

export const scan = asyncHandler(async (req, res) => {
  return success(res, await attendanceService.scanAttendance({
    driverId: req.user.id, schoolId: req.user.schoolId, ...req.body,
  }));
});

export const manual = asyncHandler(async (req, res) => {
  return success(res, await attendanceService.manualAttendance({
    driverId: req.user.id, schoolId: req.user.schoolId, ...req.body,
  }));
});

export const today = asyncHandler(async (req, res) => {
  return success(res, await attendanceService.todayForTrip(req.user.schoolId, req.params.tripId));
});

export const historyForStudent = asyncHandler(async (req, res) => {
  return success(res, await attendanceService.studentHistory(req.user.schoolId, req.params.studentId));
});