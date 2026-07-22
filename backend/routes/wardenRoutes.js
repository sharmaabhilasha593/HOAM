const express= require('express');
const router= express.Router();
const {
  getRoomRequest,
  getRooms,
  updateRoomRequest,
  getOutpasses,
  updateOutpass,
  getStudentProfileForWarden,
  getOccupancy,
  getHostels,
  createHostel,
  createRoom,
  updateRoom,
  emptyRoom,
  getVacateRequestsForWarden,
  updateVacateRequest
} = require('../controllers/wardenController');
const authMiddleware= require('../middleware/authMiddleware');
const roleMiddleware= require('../middleware/roleMiddleware');

//every route need login and warden role to access
router.use(authMiddleware, roleMiddleware('warden'));

router.get('/room-requests', getRoomRequest);
router.get('/rooms', getRooms);
router.patch('/room-requests/:id', updateRoomRequest);

router.get('/hostels', getHostels);
router.post('/hostels', createHostel);
router.post('/rooms', createRoom);
router.patch('/rooms/:id', updateRoom);
router.post('/empty-room/:studentId', emptyRoom);

router.get('/vacate-requests', getVacateRequestsForWarden);
router.patch('/vacate-requests/:id', updateVacateRequest);

router.get('/outpasses', getOutpasses);
router.patch('/outpasses/:id', updateOutpass);
router.get('/students/:studentId', getStudentProfileForWarden);
router.get('/occupancy', getOccupancy);
module.exports = router;