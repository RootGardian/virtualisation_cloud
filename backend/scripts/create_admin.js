const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const prisma = new PrismaClient();
  try {
    const email = process.env.ADMIN_EMAIL || 'admin@aseguim.org';
    const password = process.env.ADMIN_PASSWORD || 'AdminAseguim2026!';
    const name = process.env.ADMIN_NAME || 'Albert Admin';

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await prisma.admin.upsert({
      where: { email },
      update: {
        name,
        password: hashedPassword,
        isSuperAdmin: true,
        requiresPasswordChange: false,
        twoFactorEnabled: false
      },
      create: {
        name,
        email,
        password: hashedPassword,
        isSuperAdmin: true,
        requiresPasswordChange: false,
        twoFactorEnabled: false
      }
    });

    console.log('ADMIN_CREATED_SUCCESS:', {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      isSuperAdmin: admin.isSuperAdmin,
      passwordClear: password
    });
  } catch (err) {
    console.error('ERROR creating admin:', err);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();

