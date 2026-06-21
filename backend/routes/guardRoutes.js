const express = require('express');
const router = express.Router();
const { getApprovedOutpasses, verifyOutpass } = require('../controllers/guardController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.use(authMiddleware, roleMiddleware('guard'));

router.get('/outpasses', getApprovedOutpasses);
router.get('/outpasses/verify/:regNo', verifyOutpass);
 
module.exports = router;