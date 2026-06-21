const prisma = require('../lib/prisma');

// GET /api/guard/outpasses
const getApprovedOutpasses = async (req, res) => {
  try {
    const outpasses = await prisma.outpass.findMany({
      where: { status: 'approved' },
      include: {
        student: { select: { regNo: true, user: { select: { name: true } } } },
      },
      orderBy: { fromDate: 'asc' },
    });
    res.json(outpasses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch outpasses' });
  }
};

// GET /api/guard/outpasses/verify/:regNo
const verifyOutpass = async (req, res) => {
  try {
    const { regNo } = req.params;
    const now = new Date();

   
    const activeOutpass = await prisma.outpass.findFirst({
      where: {
        status: 'approved',
        fromDate: { lte: now },
        toDate: { gte: now },
        student: { regNo },
      },
      include: {
        student: { select: { regNo: true, branch: true, user: { select: { name: true } } } },
      },
    });

    if (activeOutpass) {
      return res.json({ valid: true, outpass: activeOutpass });
    }

    const anyOutpass = await prisma.outpass.findFirst({
      where: { student: { regNo } },
      orderBy: { createdAt: 'desc' },
    });

    if (!anyOutpass) {
      return res.status(404).json({ valid: false, message: 'No outpass found for this registration number' });
    }
    if (anyOutpass.status === 'pending') {
      return res.json({ valid: false, message: 'Outpass exists but is still pending approval' });
    }
    if (anyOutpass.status === 'rejected') {
      return res.json({ valid: false, message: 'Most recent outpass was rejected' });
    }
    return res.json({ valid: false, message: 'Outpass is approved but not within its valid date range' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Verification failed' });
  }
};

module.exports = { getApprovedOutpasses, verifyOutpass };