import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { historyQuerySchema } from './tracking.validation.js';
import * as controller from './tracking.controller.js';

const router = Router();
router.use(authenticate);

router.get('/my-bus', authorize('PARENT'), controller.myBus);
router.get('/trip/:tripId/history', authorize('PARENT', 'SCHOOL_ADMIN'), validate(historyQuerySchema, 'query'), controller.history);

export default router;