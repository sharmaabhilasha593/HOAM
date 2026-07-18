const prisma = require('../lib/prisma');

//get room request for particular status
//  GET /api/warden/room-requests?status=pending
const getRoomRequest=async(req,res)=>{
    try{
        const { status, hostel } = req.query;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (hostel && hostel !== 'All') {
            where.OR = [
                { preferredBlock: hostel },
                { assignedRoom: { block: hostel } }
            ];
        }
        const requests=await prisma.roomRequest.findMany({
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
                assignedRoom: true,
            },
            orderBy: { createdAt: 'desc' },     
        });
        
        res.json(requests);
    }
    catch(err){
        console.error(err);
        res.status(500).json({ message: 'Could not fetch room requests' });
    }
}

//// GET /api/warden/rooms
const getRooms=async(req,res)=>{
    try{
        const rooms=await prisma.room.findMany({
            include:{
                occupants: { select: { regNo: true, user: { select: { name: true } } } },
            },
            orderBy: { roomNumber: 'asc' },
        });
        res.json(rooms);
    }
    catch(err){
        console.error(err);
        res.status(500).json({ message: 'Could not fetch rooms' });
    }
}

// PATCH /api/warden/room-requests/:id
// body: { action: 'approve' | 'reject', roomNumber?: string, hostel?: string, remarks?: string }
const updateRoomRequest=async(req,res)=>{
    
    const requestId = Number(req.params.id);
    const { action, roomNumber, hostel, remarks } = req.body;
    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: "action must be 'approve' or 'reject'" });
    } 
    try{
        if(action==='rejected' || action==='reject'){
            const update=await prisma.roomRequest.update({
                where: { id: requestId },
                data: { status: 'rejected',processedById: req.user.id, remarks },
            })
            return res.json(update);
        }

        if (!roomNumber) return res.status(400).json({ message: 'roomNumber is required to approve' });
        if (!hostel) return res.status(400).json({ message: 'hostel is required to approve' });

        const result = await prisma.$transaction(async (tx) => {
            let room = await tx.room.findUnique({
                where: { roomNumber: roomNumber.trim() },
                include: { occupants: true },
            });
            
            if (!room) {
                // If it does not exist, automatically create the room.
                room = await tx.room.create({
                    data: {
                        roomNumber: roomNumber.trim(),
                        block: hostel,
                        capacity: 2, // default capacity
                    },
                    include: { occupants: true },
                });
            } else {
                // If it exists, validate capacity before allotment.
                if (room.occupants.length >= room.capacity) {
                    throw new Error('ROOM_FULL');
                }
                // Ensure block matches
                if (room.block !== hostel) {
                    room = await tx.room.update({
                        where: { id: room.id },
                        data: { block: hostel },
                        include: { occupants: true },
                    });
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
    catch(err){
         if (err.message === 'ROOM_FULL') return res.status(409).json({ message: 'That room is already full' });
        if (err.message === 'ROOM_NOT_FOUND') return res.status(404).json({ message: 'Room not found' });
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
          block: hostel
        }
      };
    }
    const outpasses = await prisma.outpass.findMany({
      where,
      include: {
        student: {
          select: {
            regNo: true,
            user: { select: { name: true } },
            currentRoom: {
              select: { block: true }
            }
          }
        },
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
// body: { action: 'approve' | 'reject' }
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
        currentRoom: true,
        roomRequests: {
          include: { assignedRoom: true },
          orderBy: { createdAt: 'desc' },
        },
        outpasses: {
          include: { verifiedBy: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        }
      }
    });

    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Format output to match profile structure expected by frontend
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
        outpasses: student.outpasses,
      }
    };

    res.json(userProfile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch student profile' });
  }
};

// GET /api/warden/occupancy
const getOccupancy = async (req, res) => {
  try {
    const { roomNumber, studentName } = req.query;

    const where = {};
    if (roomNumber) {
      where.roomNumber = {
        contains: roomNumber.trim(),
        mode: 'insensitive',
      };
    }

    if (studentName) {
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

    const rooms = await prisma.room.findMany({
      where,
      include: {
        occupants: {
          include: {
            user: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { roomNumber: 'asc' },
    });

    const result = [];
    rooms.forEach(room => {
      if (room.occupants.length === 0) {
        // If we are filtering by studentName, we shouldn't return empty rooms
        if (studentName) return;
        
        result.push({
          roomId: room.id,
          roomNumber: room.roomNumber,
          hostel: room.block || 'No block',
          studentId: null,
          studentName: 'No Student',
          regNo: '-',
          branch: '-',
          semester: '-',
        });
      } else {
        room.occupants.forEach(occ => {
          if (studentName && !occ.user.name.toLowerCase().includes(studentName.toLowerCase().trim())) {
            return;
          }
          result.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            hostel: room.block || 'No block',
            studentId: occ.userId,
            studentName: occ.user.name,
            regNo: occ.regNo,
            branch: occ.branch,
            semester: occ.semester,
          });
        });
      }
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch occupancy details' });
  }
};

module.exports = {
  getRoomRequest,
  getRooms,
  updateRoomRequest,
  getOutpasses,
  updateOutpass,
  getStudentProfileForWarden,
  getOccupancy
};

