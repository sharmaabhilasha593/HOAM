require('dotenv').config();
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@hostel.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  const existingAdmin = await prisma.user.findFirst({
    where: {
      OR: [
        { email: adminEmail },
        { role: 'admin' }
      ]
    }
  });

  if (existingAdmin) {
    console.log(`Admin account already exists (${existingAdmin.email})`);
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: adminEmail,
      passwordHash: passwordHash,
      role: 'admin',
      phone: '0000000000',
    }
  });

  console.log(`Successfully created default admin account: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error('Error seeding admin account:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });