const express= require('express');
const router= express.Router();
const { getRoomRequest, getRooms, updateRoomRequest, getOutpasses, updateOutpass } = require('../controllers/wardenController');
const authMiddleware= require('../middleware/authMiddleware');
const roleMiddleware= require('../middleware/roleMiddleware');

//every route need login and warden role to access
router.use(authMiddleware, roleMiddleware('warden'));

router.get('/room-requests', getRoomRequest);
router.get('/rooms', getRooms);
router.patch('/room-requests/:id', updateRoomRequest);
router.get('/outpasses', getOutpasses);
router.patch('/outpasses/:id', updateOutpass);
module.exports = router;