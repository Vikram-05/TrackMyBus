import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { updateUserSchema, createUserSchema } from './user.validation.js';
import * as userController from './user.controller.js';

const router = Router();

router.use(authenticate);
router.get('/me', userController.getMe);
router.patch('/me', validate(updateUserSchema), userController.updateMe);

router.post('/', authorize('SCHOOL_ADMIN'), tenant, validate(createUserSchema), userController.create);
router.get('/', authorize('SCHOOL_ADMIN'), tenant, userController.list);

export default router;