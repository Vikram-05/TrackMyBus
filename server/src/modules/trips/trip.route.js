import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import {
  startTripSchema, toggleScanSchema, listTripsSchema,
} from './trip.validation.js';
import * as controller from './trip.controller.js';

const router = Router();
router.use(authenticate);

router.post('/start', authorize('DRIVER'), validate(startTripSchema), controller.start);
router.post('/:id/end', authorize('DRIVER'), controller.end);
router.get('/current', authorize('DRIVER'), controller.current);
router.patch('/:id/scan-toggle', authorize('DRIVER'), validate(toggleScanSchema), controller.toggleScan);
router.get('/active', authorize('SCHOOL_ADMIN'), tenant, controller.active);
router.get('/', authorize('SCHOOL_ADMIN'), tenant, validate(listTripsSchema, 'query'), controller.list);
router.get('/:id/parent-view', authorize('PARENT'), controller.forParent);

export default router;