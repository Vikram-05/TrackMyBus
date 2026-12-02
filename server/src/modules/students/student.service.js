import { Student, ParentStudent } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { signQrToken } from '../../utils/qr.js';

export async function create(schoolId, payload) {
  const qrToken = signQrToken(`${schoolId}-${Date.now()}-${Math.random()}`);
  const student = await Student.create({ ...payload, schoolId, qrToken });
  if (payload.parentIds?.length) {
    await ParentStudent.insertMany(
      payload.parentIds.map((pid) => ({ parentId: pid, studentId: student._id }))
    );
  }
  return student;
}

export async function list(schoolId, { busId, page = 1, limit = 20 } = {}) {
  const filter = { schoolId };
  if (busId) filter.busId = busId;
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Student.find(filter).populate('busId', 'number').skip(skip).limit(limit).sort({ createdAt: -1 }),
    Student.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

export async function getById(schoolId, id) {
  const s = await Student.findOne({ _id: id, schoolId })
    .populate('busId', 'number')
    .populate('routeId', 'name')
    .populate('parentIds', 'name email phone');
  if (!s) throw ApiError.notFound('Student not found');
  return s;
}

export async function update(schoolId, id, payload) {
  const s = await Student.findOneAndUpdate({ _id: id, schoolId }, payload, { new: true });
  if (!s) throw ApiError.notFound('Student not found');
  return s;
}

export async function remove(schoolId, id) {
  const s = await Student.findOneAndDelete({ _id: id, schoolId });
  if (!s) throw ApiError.notFound('Student not found');
  await ParentStudent.deleteMany({ studentId: id });
}

export async function linkParent(schoolId, id, { parentId, relation }) {
  const s = await Student.findOne({ _id: id, schoolId });
  if (!s) throw ApiError.notFound('Student not found');
  await ParentStudent.updateOne(
    { parentId, studentId: id },
    { $setOnInsert: { relation } },
    { upsert: true }
  );
  if (!s.parentIds.includes(parentId)) {
    s.parentIds.push(parentId);
    await s.save();
  }
  return s;
}

export async function getByParent(parentId) {
  const links = await ParentStudent.find({ parentId }).populate({
    path: 'studentId',
    populate: { path: 'busId', select: 'number routeId' },
  });
  return links.map((l) => l.studentId).filter(Boolean);
}

export async function unlinkParent(schoolId, studentId, parentId) {
  const student = await Student.findOne({ _id: studentId, schoolId });
  if (!student) throw ApiError.notFound('Student not found');

  await ParentStudent.deleteOne({ parentId, studentId });
  student.parentIds = student.parentIds.filter(
    (id) => id.toString() !== parentId.toString()
  );
  await student.save();
  return student;
}

export async function regenerateQr(schoolId, id) {
  const s = await Student.findOne({ _id: id, schoolId });
  if (!s) throw ApiError.notFound('Student not found');
  s.qrToken = signQrToken(`${id}-${Date.now()}`);
  await s.save();
  return { qrToken: s.qrToken };
}