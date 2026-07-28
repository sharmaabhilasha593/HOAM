const prisma = require('../lib/prisma');

// Get room requests
// GET /api/warden/room-requests?status=pending&hostel=GH1
const getRoomRequest = async (req, res) => {
    try {
        const { status, hostel } = req.query;
        const where = {};
        if (status && status !== 'All') {
            where.status = status.toLowerCase();
        }
        if (hostel && hostel !== 'All') {
            where.OR = [
                { preferredHostel: { name: hostel } },
                { assignedRoom: { hostel: { name: hostel } } }
            ];
        }
        const requests = await prisma.roomRequest.findMany({
            where,
            include: {
                student: {
                    select: {
                        regNo: true,
                        branch: true,
                        semester: true,
                        user: { select: { name: true } },
                    },
                },
                preferredHostel: true,
                preferredRoom: true,
                assignedRoom: {
                    include: { hostel: true }
                },
            },
            orderBy: { createdAt: 'desc' },     
        });
        
        res.json(requests);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not fetch room requests' });
    }
}

// Get all rooms (optionally filtered by hostelId)
// GET /api/warden/rooms?hostelId=1
const getRooms = async (req, res) => {
    try {
        const { hostelId } = req.query;
        const where = {};
        if (hostelId) {
            where.hostelId = Number(hostelId);
        }
        const rooms = await prisma.room.findMany({
            where,
            include: {
                hostel: true,
                occupants: { select: { userId: true, regNo: true, user: { select: { name: true } } } },
            },
            orderBy: { roomNumber: 'asc' },
        });
        res.json(rooms);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not fetch rooms' });
    }
}

// PATCH /api/warden/room-requests/:id
// body: { action: 'approve' | 'reject', roomNumber?: string, hostel?: string, remarks?: string }
const updateRoomRequest = async (req, res) => {
    const requestId = Number(req.params.id);
    const { action, roomNumber, hostel, remarks } = req.body;
    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: "action must be 'approve' or 'reject'" });
    } 
    try {
        if (action === 'rejected' || action === 'reject') {
            const update = await prisma.roomRequest.update({
                where: { id: requestId },
                data: { status: 'rejected', processedById: req.user.id, remarks },
            })
            return res.json(update);
        }

        if (!roomNumber) return res.status(400).json({ message: 'roomNumber is required to approve' });
        if (!hostel) return res.status(400).json({ message: 'hostel name is required to approve' });

        const result = await prisma.$transaction(async (tx) => {
            let hostelRecord = null;
            if (!isNaN(Number(hostel))) {
                hostelRecord = await tx.hostel.findUnique({
                    where: { id: Number(hostel) }
                });
            }
            if (!hostelRecord) {
                hostelRecord = await tx.hostel.findUnique({
                    where: { name: String(hostel).trim() }
                });
            }
            if (!hostelRecord) {
                throw new Error('HOSTEL_NOT_FOUND');
            }

            let room = await tx.room.findUnique({
                where: {
                    hostelId_roomNumber: {
                        hostelId: hostelRecord.id,
                        roomNumber: String(roomNumber).trim(),
                    }
                },
                include: { occupants: true },
            });
            
            if (!room) {
                // If it does not exist, automatically create the room.
                room = await tx.room.create({
                    data: {
                        roomNumber: String(roomNumber).trim(),
                        hostelId: hostelRecord.id,
                        capacity: 2, // default capacity
                    },
                    include: { occupants: true },
                });
            } else {
                // If it exists, validate capacity before allotment.
                if (room.occupants.length >= room.capacity) {
                    throw new Error('ROOM_FULL');
                }
            }
        
            const updatedRequest = await tx.roomRequest.update({
                where: { id: requestId },
                data: { status: 'approved', assignedRoomId: room.id, processedById: req.user.id, remarks },
            });
        
            await tx.studentProfile.update({
                where: { userId: updatedRequest.studentId },
                data: { currentRoomId: room.id },
            });
        
            return updatedRequest;
        });
    
        res.json(result);
    }
    catch (err) {
        if (err.message === 'HOSTEL_NOT_FOUND') return res.status(404).json({ message: 'Hostel not found' });
        if (err.message === 'ROOM_FULL') return res.status(409).json({ message: 'That room is already full' });
        console.error(err);
        res.status(500).json({ message: 'Could not process room request' });        
    }
}

// GET /api/warden/outpasses
const getOutpasses = async (req, res) => {
  try {
    const { status, hostel } = req.query;
    const where = {};
    if (status) {
      where.status = status;
    }
    if (hostel && hostel !== 'All') {
      where.student = {
        currentRoom: {
          hostel: {
            name: hostel
          }
        }
      };
    }
    const outpasses = await prisma.outpass.findMany({
      where,
      include: {
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            user: { select: { name: true } },
            currentRoom: {
              include: { hostel: true }
            }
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
};

// PATCH /api/warden/outpasses/:id
const updateOutpass = async (req, res) => {
  const outpassId = Number(req.params.id);
  const { action } = req.body;
 
  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ message: "action must be 'approve' or 'reject'" });
  }
 
  try {
    const updated = await prisma.outpass.update({
      where: { id: outpassId },
      data: {
        status: action === 'approve' ? 'approved' : 'rejected',
        approvedById: req.user.id,
      },
      include: {
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            user: { select: { name: true } },
            currentRoom: {
              include: { hostel: true }
            }
          }
        },
        approvedBy: { include: { user: { select: { name: true } } } },
        verifiedBy: { select: { name: true } },
      },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not process outpass' });
  }
};

// GET /api/warden/students/:studentId
const getStudentProfileForWarden = async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);
    const student = await prisma.studentProfile.findUnique({
      where: { userId: studentId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
          }
        },
        currentRoom: {
          include: { hostel: true }
        },
        roomRequests: {
          include: {
            preferredHostel: true,
            preferredRoom: true,
            assignedRoom: { include: { hostel: true } }
          },
          orderBy: { createdAt: 'desc' },
        },
        outpasses: {
          include: { verifiedBy: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        },
        vacateRequests: {
          orderBy: { createdAt: 'desc' },
        }
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const userProfile = {
      id: student.userId,
      name: student.user.name,
      email: student.user.email,
      phone: student.user.phone,
      role: 'student',
      student: {
        regNo: student.regNo,
        branch: student.branch,
        semester: student.semester,
        currentRoom: student.currentRoom,
        roomRequests: student.roomRequests,
        vacateRequests: student.vacateRequests,
        outpasses: student.outpasses,
      }
    };

    res.json(userProfile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch student profile' });
  }
};

// GET /api/warden/occupancy (with server-side pagination)
const getOccupancy = async (req, res) => {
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
            }
          }
        }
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
              select: { name: true }
            }
          }
        }
      },
      orderBy: { roomNumber: 'asc' },
      skip,
      take: limit,
    });

    const result = [];
    rooms.forEach(room => {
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
        room.occupants.forEach(occ => {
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
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch occupancy details' });
  }
};

// Get all hostels
const getHostels = async (req, res) => {
  try {
    const hostels = await prisma.hostel.findMany({
      orderBy: { name: 'asc' },
      include: {
        rooms: {
          orderBy: { roomNumber: 'asc' },
          include: { occupants: true }
        }
      }
    });
    res.json(hostels);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch hostels' });
  }
};

// Create a new hostel
const createHostel = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Hostel name is required' });
    }
    const existing = await prisma.hostel.findUnique({
      where: { name: name.trim() }
    });
    if (existing) {
      return res.status(400).json({ message: 'Hostel already exists' });
    }
    const hostel = await prisma.hostel.create({
      data: { name: name.trim() }
    });
    res.status(201).json(hostel);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create hostel' });
  }
};

// Create a new room in a hostel
const createRoom = async (req, res) => {
  try {
    const { hostelId, roomNumber, capacity } = req.body;
    if (!hostelId || !roomNumber || !capacity) {
      return res.status(400).json({ message: 'hostelId, roomNumber, and capacity are required' });
    }
    const hostel = await prisma.hostel.findUnique({
      where: { id: Number(hostelId) }
    });
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    const existingRoom = await prisma.room.findUnique({
      where: {
        hostelId_roomNumber: {
          hostelId: Number(hostelId),
          roomNumber: roomNumber.trim()
        }
      }
    });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room number already exists in this hostel' });
    }
    const room = await prisma.room.create({
      data: {
        hostelId: Number(hostelId),
        roomNumber: roomNumber.trim(),
        capacity: Number(capacity)
      }
    });
    res.status(201).json(room);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create room' });
  }
};

// Update room details
const updateRoom = async (req, res) => {
  try {
    const roomId = Number(req.params.id);
    const { roomNumber, capacity } = req.body;
    
    const room = await prisma.room.findUnique({
      where: { id: roomId }
    });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    if (roomNumber && roomNumber.trim() !== room.roomNumber) {
      const existingRoom = await prisma.room.findUnique({
        where: {
          hostelId_roomNumber: {
            hostelId: room.hostelId,
            roomNumber: roomNumber.trim()
          }
        }
      });
      if (existingRoom) {
        return res.status(400).json({ message: 'Room number already exists in this hostel' });
      }
    }
    
    const updated = await prisma.room.update({
      where: { id: roomId },
      data: {
        roomNumber: roomNumber ? roomNumber.trim() : undefined,
        capacity: capacity ? Number(capacity) : undefined
      }
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update room' });
  }
};

// Remove a student's room allocation
const emptyRoom = async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);
    const student = await prisma.studentProfile.findUnique({
      where: { userId: studentId }
    });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    if (!student.currentRoomId) {
      return res.status(400).json({ message: 'Student is not currently allocated to any room' });
    }
    
    await prisma.studentProfile.update({
      where: { userId: studentId },
      data: { currentRoomId: null }
    });
    
    res.json({ message: 'Student room allocation removed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not empty room' });
  }
};

// Fetch vacate requests for Warden
const getVacateRequestsForWarden = async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status && status !== 'All') {
      where.status = status.toLowerCase();
    }
    const requests = await prisma.vacateRequest.findMany({
      where,
      include: {
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            user: { select: { name: true } },
            currentRoom: {
              include: { hostel: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch vacate requests' });
  }
};

// Update vacate request status (Approve or Reject)
const updateVacateRequest = async (req, res) => {
  const requestId = Number(req.params.id);
  const { action, remarks } = req.body;
  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ message: "action must be 'approve' or 'reject'" });
  }
  try {
    const request = await prisma.vacateRequest.findUnique({
      where: { id: requestId },
      include: { student: true }
    });
    if (!request) {
      return res.status(404).json({ message: 'Vacate request not found' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Vacate request is already processed' });
    }
    
    if (action === 'reject') {
      const updated = await prisma.vacateRequest.update({
        where: { id: requestId },
        data: {
          status: 'rejected',
          processedById: req.user.id,
          remarks
        }
      });
      return res.json(updated);
    }
    
    // If approve:
    const result = await prisma.$transaction(async (tx) => {
      // Update vacate request status
      const updated = await tx.vacateRequest.update({
        where: { id: requestId },
        data: {
          status: 'approved',
          processedById: req.user.id,
          remarks
        }
      });
      
      // Remove student's room allocation
      await tx.studentProfile.update({
        where: { userId: request.studentId },
        data: { currentRoomId: null }
      });
      
      return updated;
    });
    
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update vacate request' });
  }
};

module.exports = {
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
};
