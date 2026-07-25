const prisma = require("../lib/prisma");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// register user (public registration is restricted to students ONLY)
const register = async(req, res) => {
    try {
        const { name, email, password, regNo, branch, semester, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'name, email, and password are required' });
        }
        if (!regNo || !branch || !semester) {
            return res.status(400).json({ message: 'regNo, branch, and semester are required for student registration' });
        }

        const role = 'student'; // Always force role = student for public registration

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        const existingRegNo = await prisma.studentProfile.findUnique({
            where: { regNo }
        });

        if (existingRegNo) {
            return res.status(400).json({ message: "Student with this registration number already exists" });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await prisma.$transaction(async (tx) => {
            const created = await tx.user.create({
                data: { name, email, passwordHash, role, phone },
            });

            await tx.studentProfile.create({
                data: { userId: created.id, regNo, branch, semester: Number(semester) },
            });

            return created;
        });

        res.status(200).json({
            message: 'Registered successfully',
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    }
    catch(err) {
        console.error(err);
        res.status(500).json({ message: "Server error during registration" });
    }
}



//login user
const login=async(req,res)=>{
    try{
        const {email,password}=req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }
        const user=await prisma.user.findUnique({
            where:{email}
        })

        if(!user){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const isMatch=await bcrypt.compare(password,user.passwordHash);
        if(!isMatch){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:"7d"});
        res.status(200).json({message:"Login successful", token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
    }
    catch(err){
        console.error(err);
        res.status(500).json({message:"Login failed"});
    }
}

const getUser = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(400).json({ message: 'Invalid request' });
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, name: true, email: true, role: true, phone: true,
        student: { select: { regNo: true, branch: true, semester: true, currentRoomId: true } },
        warden: { select: { userId: true } },
      },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not fetch profile' });
  }
};

module.exports={register,login,getUser};