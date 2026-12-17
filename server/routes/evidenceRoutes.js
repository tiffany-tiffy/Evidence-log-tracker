import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { list, create, changeStatus, remove } from '../controllers/evidenceController.js';

const router = Router();
router.use(requireAuth);
router.get('/', list);
router.post('/', create);
router.patch('/:id/status', changeStatus);
router.delete('/:id', remove);
export default router;
