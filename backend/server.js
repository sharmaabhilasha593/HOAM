require('dotenv').config();
const express= require('express');
const prisma = require('./lib/prisma');
const cors=require('cors');
const authRoutes=require('./routes/authRoutes');
const studentRoutes=require('./routes/studentRoutes');
const guardRoutes=require('./routes/guardRoutes');
const wardenRoutes=require('./routes/wardenRoutes');
const app=express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/student', require('./routes/studentRoutes'));
app.use('/api/warden', require('./routes/wardenRoutes'));
app.use('/api/guard', require('./routes/guardRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/profile', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/',(req,res)=>{
    res.send('Hostel Management System Backend is running');
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
  
const PORT= process.env.PORT || 5000;

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});


//close prisma connection on server shutdown

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});