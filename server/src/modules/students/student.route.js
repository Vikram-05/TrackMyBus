import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import {
  createStudentSchema, updateStudentSchema, linkParentSchema,
} from './student.validation.js';
import * as controller from './student.controller.js';

const router = Router();
router.use(authenticate, authorize('SCHOOL_ADMIN'), tenant);

router.post('/', validate(createStudentSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id', validate(updateStudentSchema), controller.update);
router.delete('/:id', controller.remove);
router.post('/:id/parents', validate(linkParentSchema), controller.linkParent);
router.post('/:id/qr', controller.regenerateQr);
router.delete('/:id/parents/:parentId', controller.unlinkParent);

export default router;