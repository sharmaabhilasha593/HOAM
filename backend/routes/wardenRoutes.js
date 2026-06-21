const express= require('express');
const router= express.Router();
const { getRoomRequest, getRooms, updateRoomRequest, getOutpasses, updateOutpass } = require('../controllers/wardenController');
const authMiddleware= require('../middleware/authMiddleware');
const roleMiddleware= require('../middleware/roleMiddleware');

//every route need login and warden role to access
router.use(authMiddleware, roleMiddleware('warden'));

router.get('/room-request', getRoomRequest);
router.get('/rooms', getRooms);
router.patch('/room-request/:id', updateRoomRequest);
router.get('/outpass', getOutpasses);
router.patch('/outpass/:id', updateOutpass);
module.exports = router;