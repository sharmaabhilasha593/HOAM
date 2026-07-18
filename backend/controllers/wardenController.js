const prisma = require('../lib/prisma');

//get room request for particular status
//  GET /api/warden/room-requests?status=pending
const getRoomRequest=async(req,res)=>{
    try{
        const status=req.query.status;
        const requests=await prisma.roomRequest.findMany({
            where:status ? {status} : {},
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
// body: { action: 'approve' | 'reject', roomId?: number, remarks?: string }
const updateRoomRequest=async(req,res)=>{
    
    const requestId = Number(req.params.id);
    const { action, roomId, remarks } = req.body;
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

        if (!roomId) return res.status(400).json({ message: 'roomId is required to approve' });

        const result = await prisma.$transaction(async (tx) => {
            const room = await tx.room.findUnique({
                where: { id: roomId },
                include: { occupants: true }, // now StudentProfile rows, but .length works the same
            });
            if (!room) throw new Error('ROOM_NOT_FOUND');
            if (room.occupants.length >= room.capacity) throw new Error('ROOM_FULL');
        
            const updatedRequest = await tx.roomRequest.update({
                where: { id: requestId },
                data: { status: 'approved', assignedRoomId: roomId, processedById: req.user.id, remarks },
            });
        
            await tx.studentProfile.update({
                where: { userId: updatedRequest.studentId },
                data: { currentRoomId: roomId },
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


// GET /api/warden/outpasses?status=pending
const getOutpasses = async (req, res) => {
  try {
    const { status } = req.query;
    const outpasses = await prisma.outpass.findMany({
      where: status ? { status } : {},
      include: {
        student: { select: { regNo: true, user: { select: { name: true } } } },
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
        approvedById: req.user.id, // still correct unchanged — see shared-PK note in studentController
      },
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not process outpass' });
  }
};

module.exports = { getRoomRequest, getRooms, updateRoomRequest, getOutpasses, updateOutpass };

