import { Router } from 'express';
import passport from 'passport';
import { validate } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/authenticate.js';
import { 
  loginSchema, 
  registerSchema, 
  registerAdminSchema,
  // forgotPasswordSchema,
  // resetPasswordSchema 
} from './auth.validation.js';
import * as authController from './auth.controller.js';
import { config } from '../../config/env.js';

const router = Router();

// Standard auth routes
router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/register-admin', validate(registerAdminSchema), authController.registerAdmin);
router.post('/refresh', authController.refresh);
router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, authController.logout);
// router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);
// router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);

// ─── GOOGLE OAUTH ───
if (config.google.clientId && config.google.clientSecret) {
  console.log('✅ [Auth] Google OAuth routes mounted');

  router.get(
    '/google',
    (req, res, next) => {
      passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
    }
  );

  router.get(
    '/google/callback',
    (req, res, next) => {
      passport.authenticate(
        'google',
        { session: false, failureRedirect: `${config.client.url}/login` },
        (err, user, info) => {
          if (err) {
            console.error('❌ [Auth] Google Callback Error:', err.message);
            console.error(err);
            return res.status(500).json({ error: err.message });
          }
          if (!user) {
            console.error('❌ [Auth] No user returned:', info);
            return res.redirect(`${config.client.url}/login`);
          }
          req.user = user;
          authController.googleCallback(req, res, next);
        }
      )(req, res, next);
    }
  );
} else {
  console.warn('⚠️ [Auth] Google OAuth not configured — skipping /google routes');
  console.warn('   Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env');
}

export default router;