const express = require('express');
const router = express.Router();
const { getApprovedOutpasses, verifyOutpass, verifyOutpassById } = require('../controllers/guardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware, roleMiddleware('guard'));

router.get('/outpasses', getApprovedOutpasses);
router.get('/outpasses/verify/:regNo', verifyOutpass);
router.patch('/outpasses/:id/verify', verifyOutpassById);
router.patch('/verify-outpass/:id', verifyOutpassById);

module.exports = router;