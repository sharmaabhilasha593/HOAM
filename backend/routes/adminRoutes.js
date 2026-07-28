const express = require('express');
const router = express.Router();
const {
  createWarden,
  createGuard,
  getWardens,
  getGuards,
  getStudents,
  deleteUser,
  getReports,
  getHostelsForAdmin,
  createHostelForAdmin,
  deleteHostelForAdmin,
  createRoomForAdmin,
  deleteRoomForAdmin,
  updateRoomForAdmin,
  getOccupancyForAdmin,
  getOutpassesForAdmin,
  getStudentProfileForAdmin,
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All admin routes require login & admin role
router.use(authMiddleware, roleMiddleware('admin'));

router.post('/wardens', createWarden);
router.get('/wardens', getWardens);

router.post('/guards', createGuard);
router.get('/guards', getGuards);

router.get('/students', getStudents);
router.get('/students/:studentId', getStudentProfileForAdmin);

router.delete('/users/:id', deleteUser);

router.get('/reports', getReports);

router.get('/hostels', getHostelsForAdmin);
router.post('/hostels', createHostelForAdmin);
router.delete('/hostels/:id', deleteHostelForAdmin);

router.post('/rooms', createRoomForAdmin);
router.delete('/rooms/:id', deleteRoomForAdmin);
router.patch('/rooms/:id', updateRoomForAdmin);

router.get('/occupancy', getOccupancyForAdmin);
router.get('/outpasses', getOutpassesForAdmin);

module.exports = router;
