import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { createBusSchema, updateBusSchema, assignSchema } from './bus.validation.js';
import * as controller from './bus.controller.js';

const router = Router();

router.use(authenticate, authorize('SCHOOL_ADMIN'), tenant);

router.post('/', validate(createBusSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id', validate(updateBusSchema), controller.update);
router.patch('/:id/assign', validate(assignSchema), controller.assign);
router.delete('/:id', controller.remove);

export default router;