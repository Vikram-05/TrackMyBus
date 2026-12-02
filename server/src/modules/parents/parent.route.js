import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { tenant } from '../../middleware/tenant.js';
import { validate } from '../../middleware/validate.js';
import { linkStudentSchema } from './parent.validation.js';
import * as controller from './parent.controller.js';

const router = Router();
router.use(authenticate);

router.get('/me/children', authorize('PARENT'), controller.myChildren);
router.post('/me/children', authorize('PARENT'), validate(linkStudentSchema), (req, res, next) => {
  req.params.id = req.user.id;
  next();
}, controller.linkStudent);

router.use(authorize('SCHOOL_ADMIN'), tenant);
router.post('/', controller.create);
router.get('/', controller.list);
router.get('/:id/children', controller.getChildren);
router.post('/:id/children', validate(linkStudentSchema), controller.linkStudent);

export default router;