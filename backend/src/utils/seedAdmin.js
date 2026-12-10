const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

let isSeeding = false;

async function autoSeedAdmin() {
  if (isSeeding) return;
  isSeeding = true;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Admin ASEGUIM';

  if (!email || !password) {
    console.log('[SEED] Aucune variable ADMIN_EMAIL/ADMIN_PASSWORD trouvée dans .env, étape passée.');
    return;
  }

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newAdmin = await prisma.admin.create({
        data: {
          name,
          email,
          password: hashedPassword,
          isSuperAdmin: true,
          requiresPasswordChange: false,
          twoFactorEnabled: false
        }
      });
      console.log(`[SEED] Compte SuperAdmin créé avec succès : ${newAdmin.email}`);
    } else {
      console.log(`[SEED] Compte SuperAdmin actif : ${existing.email}`);
    }
  } catch (err) {
    console.warn('[SEED] Note : Impossible d\'initialiser l\'admin au boot (vérifiez la connexion DB) :', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

module.exports = { autoSeedAdmin };

