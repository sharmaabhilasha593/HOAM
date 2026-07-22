const express= require('express');
const router= express.Router();

const {
    createRoomRequest,
    getRoomRequests,
    getHostelsForStudent,
    getRoomsByHostel,
    createVacateRequest,
    getVacateRequests,
    createOutpass,
    getOutpasses
} = require('../controllers/studentController');
const authMiddleware= require('../middleware/authMiddleware');
const roleMiddleware= require('../middleware/roleMiddleware');

//every route need login and student role to access
router.use(authMiddleware, roleMiddleware('student'));

router.post('/room-request', createRoomRequest);
router.get('/room-request', getRoomRequests);

router.get('/hostels', getHostelsForStudent);
router.get('/rooms-by-hostel', getRoomsByHostel);

router.post('/vacate-request', createVacateRequest);
router.get('/vacate-requests', getVacateRequests);

router.post('/outpass', createOutpass);
router.get('/outpass', getOutpasses);

module.exports = router;