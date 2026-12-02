import { Student } from '../../models/index.js';
import { verifyQrToken, signQrToken } from '../../utils/qr.js';
import { ApiError } from '../../utils/ApiError.js';

export async function resolveStudentFromQr(qrToken, schoolId) {
  const studentId = verifyQrToken(qrToken);
  if (!studentId) throw ApiError.badRequest('Invalid QR code');
  const student = await Student.findOne({ _id: studentId, schoolId });
  if (!student) throw ApiError.notFound('Student not found');
  return student;
}

export async function issueQrForStudent(studentId) {
  return { qrToken: signQrToken(studentId) };
}