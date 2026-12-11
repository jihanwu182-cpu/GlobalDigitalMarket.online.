
const express = require('express');
const multer = require('multer');

const router = express.Router();

// ============================================================
// PAYMENT METHOD IMAGE UPLOAD CONFIGURATION
// ============================================================

const paymentMethodUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
    } else {
      callback(
        new Error('Only JPG, PNG and WebP images are allowed.')
      );
    }
  },
});

// ============================================================
// ADMIN CONTROLLER
// ============================================================

const {
  adminLogin,
  getDashboard,
  getUsers,
  getUser,
  updateUserStatus,
  fundUserAccount,
  debitUserAccount,
  getTransactions,
  getDeposits,
  getWithdrawals,
  updateTransactionStatus,
  rejectDeposit,
  getKycRequests,
  approveKyc,
  rejectKyc,
  getInvestmentPlans,
  createInvestmentPlan,
  updateInvestmentPlan,
  deleteInvestmentPlan,
  getSignalPlans,
  createSignalPlan,
  updateSignalPlan,
  deleteSignalPlan,
  getUserSignal,
  updateUserSignal,

  // Global Signal Strength
  getGlobalSignalStrength,
  updateGlobalSignalStrength,

  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  generateWithdrawalCodeForUser,
  sendWithdrawalCodeEmail,
  getWithdrawalDetails,
  reverseWithdrawal,
  rejectWithdrawal,
} = require('../controllers/adminController');

const {
  getAdminNotifications,
  createNotification,
} = require('../controllers/notificationController');

// ============================================================
// ADMIN MIDDLEWARE
// ============================================================

const {
  adminMiddleware,
} = require('../middleware/auth');

// ============================================================
// SAFETY CHECK
// ============================================================

const requiredHandlers = {
  adminLogin,
  adminMiddleware,
  getDashboard,
  getUsers,
  getUser,
  updateUserStatus,
  fundUserAccount,
  debitUserAccount,
  getTransactions,
  getDeposits,
  getWithdrawals,
  updateTransactionStatus,
  rejectDeposit,
  getKycRequests,
  approveKyc,
  rejectKyc,
  getInvestmentPlans,
  createInvestmentPlan,
  updateInvestmentPlan,
  deleteInvestmentPlan,
  getSignalPlans,
  createSignalPlan,
  updateSignalPlan,
  deleteSignalPlan,
  getUserSignal,
  updateUserSignal,

  // Global Signal Strength
  getGlobalSignalStrength,
  updateGlobalSignalStrength,

  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod,
  generateWithdrawalCodeForUser,
  sendWithdrawalCodeEmail,
  getWithdrawalDetails,
  reverseWithdrawal,
  rejectWithdrawal,
};

for (const [name, handler] of Object.entries(requiredHandlers)) {
  if (typeof handler !== 'function') {
    throw new Error(
      `Admin route configuration error: "${name}" is not exported as a function.`
    );
  }
}

// ============================================================
// ADMIN LOGIN
// ============================================================

router.post('/login', adminLogin);

// ============================================================
// PROTECT ALL OTHER ADMIN ROUTES
// ============================================================

router.use(adminMiddleware);

// ============================================================
// GLOBAL SIGNAL STRENGTH
// ============================================================

router.get(
  '/global-signal-strength',
  getGlobalSignalStrength
);

router.patch(
  '/global-signal-strength',
  updateGlobalSignalStrength
);

// ============================================================
// DASHBOARD
// ============================================================

router.get('/dashboard', getDashboard);

// ============================================================
// USERS
// ============================================================

router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.patch('/users/:id/status', updateUserStatus);

// ============================================================
// USER ACCOUNT CREDIT / DEBIT
// ============================================================

router.post('/users/:id/fund', fundUserAccount);
router.post('/users/:id/debit', debitUserAccount);

// ============================================================
// USER SIGNAL
// ============================================================

router.get('/users/:id/signal', getUserSignal);
router.patch('/users/:id/signal', updateUserSignal);

// ============================================================
// TRANSACTIONS
// ============================================================

router.get('/transactions', getTransactions);
router.patch('/transactions/:id/status', updateTransactionStatus);

// ============================================================
// DEPOSITS
// ============================================================

router.get('/deposits', getDeposits);
router.patch('/deposits/:id/reject', rejectDeposit);

// ============================================================
// WITHDRAWALS
// ============================================================

router.get('/withdrawals', getWithdrawals);
router.get('/withdrawals/:id', getWithdrawalDetails);
router.patch('/withdrawals/:id/reject', rejectWithdrawal);
router.patch('/withdrawals/:id/reverse', reverseWithdrawal);

// ============================================================
// WITHDRAWAL CODES
// ============================================================

router.post('/withdrawal-codes', generateWithdrawalCodeForUser);
router.post('/withdrawal-codes/:id/email', sendWithdrawalCodeEmail);

// ============================================================
// KYC
// ============================================================

router.get('/kyc', getKycRequests);
router.patch('/kyc/:id/approve', approveKyc);
router.patch('/kyc/:id/reject', rejectKyc);

// ============================================================
// NOTIFICATIONS
// ============================================================

router.get('/notifications', getAdminNotifications);
router.post('/notifications', createNotification);

// ============================================================
// INVESTMENT PLANS
// ============================================================

router.get('/investment-plans', getInvestmentPlans);
router.post('/investment-plans', createInvestmentPlan);
router.patch('/investment-plans/:id', updateInvestmentPlan);
router.delete('/investment-plans/:id', deleteInvestmentPlan);

// ============================================================
// SIGNAL PLANS
// ============================================================

router.get('/signal-plans', getSignalPlans);
router.post('/signal-plans', createSignalPlan);
router.patch('/signal-plans/:id', updateSignalPlan);
router.delete('/signal-plans/:id', deleteSignalPlan);

// ============================================================
// PAYMENT METHODS
// ============================================================

router.get('/payment-methods', getPaymentMethods);
router.post('/payment-methods', createPaymentMethod);
router.patch('/payment-methods/:id', updatePaymentMethod);
router.delete('/payment-methods/:id', deletePaymentMethod);

// ============================================================
// PAYMENT METHOD LOGO / QR CODE UPLOAD
// ============================================================

router.post(
  '/payment-methods/upload',
  paymentMethodUpload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please select an image.',
        });
      }

      const kind = String(
        req.body.kind || ''
      ).trim().toLowerCase();

      if (!['logo', 'qr'].includes(kind)) {
        return res.status(400).json({
          message: 'Image kind must be logo or qr.',
        });
      }

      const cloudinary = require('../config/cloudinary');

      const folder =
        kind === 'logo'
          ? 'globaldigitalmarket/payment-method-logos'
          : 'globaldigitalmarket/payment-method-qr-codes';

      const uploadedFile = await new Promise(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder,
              resource_type: 'image',
            },
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve(result);
              }
            }
          );

          stream.end(req.file.buffer);
        }
      );

      return res.status(201).json({
        message: 'Payment method image uploaded successfully.',
        url: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        kind,
      });

    } catch (error) {
      console.error(
        'Payment method image upload error:',
        error
      );

      return next(error);
    }
  }
);

// ============================================================
// EXPORT
// ============================================================

module.exports = router;
