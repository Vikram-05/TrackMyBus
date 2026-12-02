import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { createSchoolSchema, updateSchoolSchema } from './school.validation.js';
import * as controller from './school.controller.js';

const router = Router();

router.get('/public/:code', controller.publicByCode);

router.use(authenticate);
router.post('/', authorize('SCHOOL_ADMIN'), validate(createSchoolSchema), controller.create);
router.get('/:id', authorize('SCHOOL_ADMIN'), tenant, controller.getById);
router.patch('/:id', authorize('SCHOOL_ADMIN'), tenant, validate(updateSchoolSchema), controller.update);

export default router;