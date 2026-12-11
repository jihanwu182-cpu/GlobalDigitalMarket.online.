
const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

// ============================================================
// AUTHENTICATION
// ============================================================

router.use(authMiddleware);

// ============================================================
// GLOBAL SIGNAL STRENGTH
// ============================================================

// All authenticated customers can view the same global percentage.
// Customers cannot modify this setting.

router.get(
  '/global-signal-strength',
  userController.getGlobalSignalStrength
);

// ============================================================
// USER PROFILE
// ============================================================

router.get('/:id', userController.getUserProfile);

router.put('/:id', userController.updateUserProfile);

// ============================================================
// USER ACCOUNTS
// ============================================================

router.get('/:id/accounts', userController.getUserAccounts);

router.post('/:id/accounts', userController.createTradingAccount);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;
