const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');

// POST /api/admin/wardens
const createWarden = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const warden = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone ? phone.trim() : null,
          passwordHash,
          role: 'warden',
        },
      });

      await tx.wardenProfile.create({
        data: {
          userId: createdUser.id,
        },
      });

      return createdUser;
    });

    res.status(201).json({
      message: 'Warden created successfully',
      warden: {
        id: warden.id,
        name: warden.name,
        email: warden.email,
        phone: warden.phone,
        role: warden.role,
        createdAt: warden.createdAt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create warden' });
  }
};

// POST /api/admin/guards
const createGuard = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const guard = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: 'guard',
      },
    });

    res.status(201).json({
      message: 'Guard created successfully',
      guard: {
        id: guard.id,
        name: guard.name,
        email: guard.email,
        phone: guard.phone,
        role: guard.role,
        createdAt: guard.createdAt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create guard' });
  }
};

// GET /api/admin/wardens
const getWardens = async (req, res) => {
  try {
    const wardens = await prisma.user.findMany({
      where: { role: 'warden' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(wardens);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch wardens' });
  }
};

// GET /api/admin/guards
const getGuards = async (req, res) => {
  try {
    const guards = await prisma.user.findMany({
      where: { role: 'guard' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(guards);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch guards' });
  }
};

// GET /api/admin/students
const getStudents = async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'student' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            currentRoom: {
              include: { hostel: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch students' });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (userId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Admin users cannot be deleted' });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    res.json({ message: `User (${targetUser.role}) deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete user' });
  }
};

// GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const [
      totalStudents,
      totalWardens,
      totalGuards,
      totalHostels,
      totalRooms,
      roomsWithOccupants,
      pendingRoomRequests,
      pendingOutpasses,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.user.count({ where: { role: 'warden' } }),
      prisma.user.count({ where: { role: 'guard' } }),
      prisma.hostel.count(),
      prisma.room.count(),
      prisma.room.findMany({
        include: { occupants: true },
      }),
      prisma.roomRequest.count({ where: { status: 'pending' } }),
      prisma.outpass.count({ where: { status: 'pending' } }),
    ]);

    const occupiedRooms = roomsWithOccupants.filter((r) => r.occupants.length > 0).length;
    const availableRooms = totalRooms - occupiedRooms;

    res.json({
      totalStudents,
      totalWardens,
      totalGuards,
      totalHostels,
      totalRooms,
      occupiedRooms,
      availableRooms,
      pendingRoomRequests,
      pendingOutpasses,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch reports' });
  }
};

// GET /api/admin/hostels
const getHostelsForAdmin = async (req, res) => {
  try {
    const hostels = await prisma.hostel.findMany({
      orderBy: { name: 'asc' },
      include: {
        rooms: {
          orderBy: { roomNumber: 'asc' },
          include: { occupants: true },
        },
      },
    });
    res.json(hostels);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch hostels' });
  }
};

// POST /api/admin/hostels
const createHostelForAdmin = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Hostel name is required' });
    }
    const existing = await prisma.hostel.findUnique({
      where: { name: name.trim() },
    });
    if (existing) {
      return res.status(400).json({ message: 'Hostel with this name already exists' });
    }
    const hostel = await prisma.hostel.create({
      data: { name: name.trim() },
    });
    res.status(201).json(hostel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create hostel' });
  }
};

// DELETE /api/admin/hostels/:id
const deleteHostelForAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const hostel = await prisma.hostel.findUnique({
      where: { id },
      include: { rooms: true },
    });

    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    await prisma.hostel.delete({
      where: { id },
    });

    res.json({ message: 'Hostel deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete hostel' });
  }
};

// POST /api/admin/rooms
const createRoomForAdmin = async (req, res) => {
  try {
    const { hostelId, roomNumber, capacity } = req.body;
    if (!hostelId || !roomNumber || !capacity) {
      return res.status(400).json({ message: 'hostelId, roomNumber, and capacity are required' });
    }
    const hostel = await prisma.hostel.findUnique({
      where: { id: Number(hostelId) },
    });
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    const existingRoom = await prisma.room.findUnique({
      where: {
        hostelId_roomNumber: {
          hostelId: Number(hostelId),
          roomNumber: roomNumber.trim(),
        },
      },
    });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room number already exists in this hostel' });
    }
    const room = await prisma.room.create({
      data: {
        hostelId: Number(hostelId),
        roomNumber: roomNumber.trim(),
        capacity: Number(capacity),
      },
    });
    res.status(201).json(room);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create room' });
  }
};

// DELETE /api/admin/rooms/:id
const deleteRoomForAdmin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const room = await prisma.room.findUnique({
      where: { id },
      include: { occupants: true },
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.occupants.length > 0) {
      return res.status(400).json({ message: 'Cannot delete a room that currently has occupants' });
    }

    await prisma.room.delete({
      where: { id },
    });

    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete room' });
  }
};

// PATCH /api/admin/rooms/:id
const updateRoomForAdmin = async (req, res) => {
  try {
    const roomId = Number(req.params.id);
    const { roomNumber, capacity } = req.body;

    const room = await prisma.room.findUnique({
      where: { id: roomId },
    });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const existingRoom = await prisma.room.findUnique({
        where: {
          hostelId_roomNumber: {
            hostelId: room.hostelId,
            roomNumber: roomNumber.trim(),
          },
        },
      });
      if (existingRoom) {
        return res.status(400).json({ message: 'Room number already exists in this hostel' });
      }
    }

    const updated = await prisma.room.update({
      where: { id: roomId },
      data: {
        roomNumber: roomNumber ? roomNumber.trim() : undefined,
        capacity: capacity ? Number(capacity) : undefined,
      },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update room' });
  }
};

// GET /api/admin/occupancy (with server-side pagination)
const getOccupancyForAdmin = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const { roomNumber, studentName } = req.query;

    const where = {};
    if (roomNumber && roomNumber.trim()) {
      where.roomNumber = {
        contains: roomNumber.trim(),
        mode: 'insensitive',
      };
    }

    if (studentName && studentName.trim()) {
      where.occupants = {
        some: {
          user: {
            name: {
              contains: studentName.trim(),
              mode: 'insensitive',
            },
          },
        },
      };
    }

    const totalRooms = await prisma.room.count({ where });

    const rooms = await prisma.room.findMany({
      where,
      include: {
        hostel: true,
        occupants: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { roomNumber: 'asc' },
      skip,
      take: limit,
    });

    const result = [];
    rooms.forEach((room) => {
      if (room.occupants.length === 0) {
        if (!studentName) {
          result.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            hostel: room.hostel.name || 'No block',
            capacity: room.capacity,
            occupantCount: 0,
            studentId: null,
            studentName: 'No Student',
            regNo: '-',
            branch: '-',
            semester: '-',
          });
        }
      } else {
        room.occupants.forEach((occ) => {
          if (studentName && !occ.user.name.toLowerCase().includes(studentName.toLowerCase().trim())) {
            return;
          }
          result.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            hostel: room.hostel.name || 'No block',
            capacity: room.capacity,
            occupantCount: room.occupants.length,
            studentId: occ.userId,
            studentName: occ.user.name,
            regNo: occ.regNo,
            branch: occ.branch,
            semester: occ.semester,
          });
        });
      }
    });

    res.json({
      occupancy: result,
      pagination: {
        page,
        limit,
        totalRooms,
        totalPages: Math.ceil(totalRooms / limit) || 1,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch room occupancy' });
  }
};

// GET /api/admin/outpasses
const getOutpassesForAdmin = async (req, res) => {
  try {
    const outpasses = await prisma.outpass.findMany({
      include: {
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            user: { select: { name: true } },
            currentRoom: {
              include: { hostel: true },
            },
          },
        },
        approvedBy: {
          include: {
            user: { select: { name: true } },
          },
        },
        verifiedBy: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(outpasses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch outpasses' });
  }
};

// GET /api/admin/students/:studentId
const getStudentProfileForAdmin = async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);
    const student = await prisma.studentProfile.findUnique({
      where: { userId: studentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },
        currentRoom: {
          include: { hostel: true },
        },
        roomRequests: {
          include: {
            preferredHostel: true,
            preferredRoom: true,
            assignedRoom: { include: { hostel: true } },
            processedBy: { include: { user: { select: { name: true } } } },
          },
          orderBy: { createdAt: 'desc' },
        },
        vacateRequests: {
          include: {
            processedBy: { include: { user: { select: { name: true } } } },
          },
          orderBy: { createdAt: 'desc' },
        },
        outpasses: {
          include: {
            approvedBy: { include: { user: { select: { name: true } } } },
            verifiedBy: { select: { name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json({
      id: student.user.id,
      name: student.user.name,
      email: student.user.email,
      phone: student.user.phone,
      role: student.user.role,
      user: student.user,
      student: {
        regNo: student.regNo,
        branch: student.branch,
        semester: student.semester,
        currentRoom: student.currentRoom,
        roomRequests: student.roomRequests,
        vacateRequests: student.vacateRequests,
        outpasses: student.outpasses,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch student details' });
  }
};

module.exports = {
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
};
