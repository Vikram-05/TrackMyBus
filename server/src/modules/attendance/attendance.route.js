import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { scanSchema, manualSchema } from './attendance.validation.js';
import * as controller from './attendance.controller.js';

const router = Router();
router.use(authenticate);

router.post('/scan', authorize('DRIVER'), validate(scanSchema), controller.scan);
router.post('/manual', authorize('DRIVER'), validate(manualSchema), controller.manual);
router.get('/today/:tripId', authorize('DRIVER', 'SCHOOL_ADMIN'), controller.today);
router.get('/student/:studentId', authorize('SCHOOL_ADMIN', 'PARENT'), tenant, controller.historyForStudent);

export default router;