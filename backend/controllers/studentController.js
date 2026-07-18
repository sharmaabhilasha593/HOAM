const prisma = require('../lib/prisma');
// POST /api/student/room-request
const createRoomRequest = async (req, res) => {
    try{
        const {preferredBlock,preferredRoom} = req.body;
        if (!preferredBlock || !['GH1', 'GH2', 'GH3'].includes(preferredBlock)) {
            return res.status(400).json({ message: 'Preferred Block must be GH1, GH2, or GH3' });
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
        
        const student=await prisma.studentProfile.findUnique({
        where:{
            userId:req.user.id
        }
        });

        if(student.currentRoomId){
        throw new Error("STUDENT_ALREADY_ASSIGNED");
        }
        const roomRequest = await prisma.roomRequest.create({
            data:{
                studentId: req.user.id,
                preferredBlock,
                preferredRoom,
                status: 'pending'
            },
        });

        res.status(200).json({ message: 'Room request created successfully', roomRequest });
    }
    catch(err){
        console.error(err);
        if(err.message==="STUDENT_ALREADY_ASSIGNED"){
        return res.status(400).json({
            message:"Student already has a room"
        });
        }
        res.status(500).json({ message: 'Could not create room request' });
    }
}

// GET /api/student/room-request
const getRoomRequests = async (req, res) => {
    try{
        const requests = await prisma.roomRequest.findMany({
            where: { studentId: req.user.id },
            include: { assignedRoom: true },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json( requests );
    }
    catch(err){
        console.error(err);
        res.status(500).json({ message: 'Could not fetch room requests' });
    }
}

// POST /api/student/outpass
const createOutpass = async (req, res) => {
    try{
        const {reason,destination,fromDate,toDate} = req.body;
        if (!reason || !fromDate || !toDate) {
            return res.status(400).json({ message: 'reason, fromDate, and toDate are required' });
        }
        if (new Date(fromDate) > new Date(toDate)) {
            return res.status(400).json({ message: 'fromDate cannot be after toDate' });
        }

        const outpass=await prisma.outpass.create({
            data:{
                studentId: req.user.id,
                reason,
                destination,
                fromDate: new Date(fromDate),
                toDate: new Date(toDate),
            },
        });
        res.status(201).json(outpass);
    }
    catch(err){
        console.log(err);
        return res.status(501).json({message: 'Could not create Outpass Request'});
    }
}

// GET /api/student/outpass
const getOutpasses = async (req, res) => {
    try {
        const outpasses = await prisma.outpass.findMany({
        where: { studentId: req.user.id },
        include: {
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
    createOutpass,
    getOutpasses
};