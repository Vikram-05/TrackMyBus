import admin from 'firebase-admin';
import { config } from '../../config/env.js';
import { User, Notification } from '../../models/index.js';
import { logger } from '../../config/logger.js';

let initialized = false;
function ensureInit() {
  if (initialized || !config.firebase.projectId) return;
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey,
      }),
    });
    initialized = true;
  } catch (err) {
    logger.warn({ err }, 'Firebase init failed (non-fatal)');
  }
}

export async function sendToUser(userId, { title, body, data = {} }) {
  ensureInit();
  const user = await User.findById(userId).select('fcmTokens');
  if (!user || !user.fcmTokens?.length || !initialized) return;

  try {
    await admin.messaging().sendEachForMulticast({
      tokens: user.fcmTokens,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
    });
  } catch (err) {
    logger.warn({ err }, 'FCM send failed');
  }
}

export async function notifyParentsOfAttendance({ student, type, trip }) {
  const { ParentStudent } = await import('../../models/index.js');
  const links = await ParentStudent.find({ studentId: student._id });
  const title = type === 'CHECK_IN' ? `${student.name} boarded` : `${student.name} dropped off`;
  const body = `${new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} · Bus trip update`;

  await Promise.all(links.map(async (link) => {
    await Notification.create({
      schoolId: student.schoolId,
      userId: link.parentId,
      type,
      title,
      body,
      data: { studentId: student._id, tripId: trip._id },
    });
    await sendToUser(link.parentId, { title, body });
  }));
}