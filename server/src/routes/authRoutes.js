import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, currentUser } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

router.post('/register', validateRequest({ body: registerSchema }), asyncHandler(register));
router.post('/login', loginLimiter, validateRequest({ body: loginSchema }), asyncHandler(login));
router.post('/logout', logout);
router.get('/me', requireAuth, asyncHandler(currentUser));

export default router;
