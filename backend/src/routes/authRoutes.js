const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginSchema, changePasswordSchema } = require('../validators/authValidator');

const router = express.Router();

// Public registration disabled for production security; owners are created via seed:owner or Owner-only /api/master/users
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);
router.put('/change-password', protect, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
