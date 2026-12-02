import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { createDriverSchema, updateDriverSchema } from './driver.validation.js';
import * as controller from './driver.controller.js';

const router = Router();
router.use(authenticate);

// 👇 Driver self-routes MUST come before the admin block
router.get('/me/bus', authorize('DRIVER'), controller.myBus);

// 👇 Admin block — everything below requires SCHOOL_ADMIN + tenant
router.use(authorize('SCHOOL_ADMIN'), tenant);
router.post('/', validate(createDriverSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id', validate(updateDriverSchema), controller.update);

export default router;