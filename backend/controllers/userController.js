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
                block: true,
              },
            },
            roomRequests: {
              include: { assignedRoom: true },
              orderBy: { createdAt: 'desc' },
            },
            outpasses: {
              include: { verifiedBy: { select: { name: true } } },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch user profile' });
  }
};

module.exports = { getUserProfile };
