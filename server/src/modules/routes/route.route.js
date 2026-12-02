import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { createRouteSchema, updateRouteSchema } from './route.validation.js';
import * as controller from './route.controller.js';

const router = Router();
router.use(authenticate, authorize('SCHOOL_ADMIN'), tenant);

router.post('/', validate(createRouteSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id', validate(updateRouteSchema), controller.update);
router.delete('/:id', controller.remove);

export default router;