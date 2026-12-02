import { User, Student, ParentStudent } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

export async function createParent(schoolId, payload) {
  const exists = await User.findOne({ email: payload.email });
  if (exists) throw ApiError.conflict('Email already registered');
  const parent = await User.create({
    ...payload,
    schoolId,
    role: 'PARENT',
    passwordHash: payload.password ? (await import('bcryptjs')).hashSync(payload.password, 10) : undefined,
  });
  return parent.toSafeJSON();
}

export async function listParents(schoolId) {
  return User.find({ schoolId, role: 'PARENT' }).select('name email phone isActive createdAt');
}

export async function getParentChildren(schoolId, parentId) {
  const links = await ParentStudent.find({ parentId })
    .populate({
      path: 'studentId',
      match: { schoolId },
      populate: [{ path: 'busId', select: 'number routeId' }],
    });
  return links.map((l) => ({
    relation: l.relation,
    student: l.studentId,
  })).filter((x) => x.student);
}

export async function linkStudent(parentId, { studentId, relation }) {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student not found');
  await ParentStudent.updateOne(
    { parentId, studentId },
    { $setOnInsert: { relation } },
    { upsert: true }
  );
  if (!student.parentIds.includes(parentId)) {
    student.parentIds.push(parentId);
    await student.save();
  }
  return { ok: true };
}