const prisma = require('../lib/prisma');

// GET /api/users/profile
const getUserProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        student: {
          select: {
            regNo: true,
            branch: true,
            semester: true,
            currentRoom: {
              select: {
                id: true,
                roomNumber: true,
                hostel: {
                  select: { name: true }
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'warden') {
      const [
        approvedRoomReqs,
        rejectedRoomReqs,
        pendingRoomReqs,
        approvedOutpasses,
        rejectedOutpasses,
        pendingOutpasses,
      ] = await Promise.all([
        prisma.roomRequest.count({ where: { status: 'approved' } }),
        prisma.roomRequest.count({ where: { status: 'rejected' } }),
        prisma.roomRequest.count({ where: { status: 'pending' } }),
        prisma.outpass.count({ where: { status: 'approved' } }),
        prisma.outpass.count({ where: { status: 'rejected' } }),
        prisma.outpass.count({ where: { status: 'pending' } }),
      ]);

      user.wardenStats = {
        roomRequests: {
          approved: approvedRoomReqs,
          rejected: rejectedRoomReqs,
          pending: pendingRoomReqs,
        },
        outpasses: {
          approved: approvedOutpasses,
          rejected: rejectedOutpasses,
          pending: pendingOutpasses,
        },
      };
    }

    if (user.role === 'guard') {
      const verifiedCount = await prisma.outpass.count({
        where: { verifiedById: user.id, guardVerified: true },
      });
      user.guardStats = {
        verifiedOutpasses: verifiedCount,
      };
      user.verifiedOutpassesCount = verifiedCount;
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch user profile' });
  }
};

// GET /api/users/profile/:studentId
const getStudentProfileById = async (req, res) => {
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

module.exports = { getUserProfile, getStudentProfileById };
