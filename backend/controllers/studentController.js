const prisma = require('../lib/prisma');

// POST /api/student/room-request
const createRoomRequest = async (req, res) => {
    try {
        const { preferredHostelId, preferredRoomId } = req.body;
        if (!preferredHostelId) {
            return res.status(400).json({ message: 'Preferred Hostel is required' });
        }
        
        const existingRequest = await prisma.roomRequest.findFirst({
            where: {
                studentId: req.user.id,
                status: 'pending'
            }
        });

        if (existingRequest) {
            return res.status(400).json({ message: 'You already have a pending room request' });
        }
        
        const student = await prisma.studentProfile.findUnique({
            where: {
                userId: req.user.id
            }
        });

        if (student.currentRoomId) {
            throw new Error("STUDENT_ALREADY_ASSIGNED");
        }

        if (preferredRoomId) {
            const room = await prisma.room.findUnique({
                where: { id: Number(preferredRoomId) },
                include: { occupants: true }
            });
            if (!room) {
                return res.status(404).json({ message: 'Preferred room not found' });
            }
            if (room.hostelId !== Number(preferredHostelId)) {
                return res.status(400).json({ message: 'Preferred room does not belong to the selected hostel' });
            }
            if (room.occupants.length >= room.capacity) {
                return res.status(400).json({ message: 'Preferred room is full' });
            }
        }

        const roomRequest = await prisma.roomRequest.create({
            data: {
                studentId: req.user.id,
                preferredHostelId: Number(preferredHostelId),
                preferredRoomId: preferredRoomId ? Number(preferredRoomId) : null,
                status: 'pending'
            },
        });

        res.status(200).json({ message: 'Room request created successfully', roomRequest });
    }
    catch (err) {
        console.error(err);
        if (err.message === "STUDENT_ALREADY_ASSIGNED") {
            return res.status(400).json({
                message: "Student already has a room"
            });
        }
        res.status(500).json({ message: 'Could not create room request' });
    }
}

// GET /api/student/room-request
const getRoomRequests = async (req, res) => {
    try {
        const requests = await prisma.roomRequest.findMany({
            where: { studentId: req.user.id },
            include: {
                preferredHostel: true,
                preferredRoom: true,
                assignedRoom: {
                    include: { hostel: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json(requests);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not fetch room requests' });
    }
}

// GET /api/student/hostels
const getHostelsForStudent = async (req, res) => {
  try {
    const hostels = await prisma.hostel.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(hostels);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch hostels' });
  }
};

// GET /api/student/rooms-by-hostel?hostelId=1
const getRoomsByHostel = async (req, res) => {
  try {
    const { hostelId } = req.query;
    if (!hostelId) {
      return res.status(400).json({ message: 'hostelId query parameter is required' });
    }
    const rooms = await prisma.room.findMany({
      where: { hostelId: Number(hostelId) },
      include: { occupants: true },
      orderBy: { roomNumber: 'asc' }
    });
    
    // Filter rooms that still have available capacity
    const availableRooms = rooms.filter(r => r.occupants.length < r.capacity);
    
    const formatted = availableRooms.map(r => ({
      id: r.id,
      roomNumber: r.roomNumber,
      capacity: r.capacity,
      occupancy: r.occupants.length
    }));
    
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch rooms' });
  }
};

// POST /api/student/vacate-request
const createVacateRequest = async (req, res) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id }
    });
    if (!student.currentRoomId) {
      return res.status(400).json({ message: 'You do not have an active room allocation to vacate' });
    }
    
    const existingRequest = await prisma.vacateRequest.findFirst({
      where: {
        studentId: req.user.id,
        status: 'pending'
      }
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending vacate request' });
    }
    
    const vacateRequest = await prisma.vacateRequest.create({
      data: {
        studentId: req.user.id,
        status: 'pending'
      }
    });
    res.status(201).json({ message: 'Vacate request submitted successfully', vacateRequest });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not submit vacate request' });
  }
};

// GET /api/student/vacate-requests
const getVacateRequests = async (req, res) => {
  try {
    const requests = await prisma.vacateRequest.findMany({
      where: { studentId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch vacate requests' });
  }
};

// POST /api/student/outpass
const createOutpass = async (req, res) => {
    try {
        const { reason, destination, fromDate, toDate } = req.body;
        if (!reason || !fromDate || !toDate) {
            return res.status(400).json({ message: 'reason, fromDate, and toDate are required' });
        }
        if (new Date(fromDate) > new Date(toDate)) {
            return res.status(400).json({ message: 'fromDate cannot be after toDate' });
        }

        const outpass = await prisma.outpass.create({
            data: {
                studentId: req.user.id,
                reason,
                destination,
                fromDate: new Date(fromDate),
                toDate: new Date(toDate),
            },
        });
        res.status(201).json(outpass);
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Could not create Outpass Request' });
    }
}

// GET /api/student/outpass
const getOutpasses = async (req, res) => {
    try {
        const outpasses = await prisma.outpass.findMany({
            where: { studentId: req.user.id },
            include: {
                student: {
                    select: {
                        regNo: true,
                        branch: true,
                        semester: true,
                        user: { select: { name: true } },
                        currentRoom: { include: { hostel: true } }
                    }
                },
                approvedBy: { include: { user: { select: { name: true } } } },
                verifiedBy: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.json(outpasses);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not fetch outpasses' });
    }
}

module.exports = {
    createRoomRequest,
    getRoomRequests,
    getHostelsForStudent,
    getRoomsByHostel,
    createVacateRequest,
    getVacateRequests,
    createOutpass,
    getOutpasses
};