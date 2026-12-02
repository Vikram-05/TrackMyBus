import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import * as controller from './notification.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', controller.list);
router.post('/:id/read', controller.markRead);
router.post('/read-all', controller.markAllRead);

export default router;