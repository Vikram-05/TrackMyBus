import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import * as controller from './analytics.controller.js';

const router = Router();
router.use(authenticate, authorize('SCHOOL_ADMIN'), tenant);

router.get('/summary', controller.summary);
router.get('/attendance', controller.attendance);

export default router;