import { success } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Notification } from '../../models/index.js';

export const list = asyncHandler(async (req, res) => {
  const items = await Notification.find({ userId: req.user.id })
    .sort({ createdAt: -1 }).limit(50);
  return success(res, items);
});

export const markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne(
    { _id: req.params.id, userId: req.user.id },
    { readAt: new Date() }
  );
  return success(res, null, 'Marked as read');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user.id, readAt: { $exists: false } },
    { readAt: new Date() }
  );
  return success(res, null, 'All marked read');
});