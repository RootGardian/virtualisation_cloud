const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const exposants = await prisma.participant.findMany({
    where: {
      categorieBadge: { contains: 'Exposant', mode: 'insensitive' }
    },
    select: {
      nom: true,
      prenom: true,
      entreprise: true,
      telephone: true,
      categorieBadge: true,
      formula: true
    }
  });

  console.log(JSON.stringify(exposants, null, 2));
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
