import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateUserWithPhone() {
  try {
    // Trouver le premier utilisateur
    const user = await prisma.user.findFirst();
    
    if (user) {
      // Mettre à jour avec un numéro de téléphone
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { phone: '+33123456789' }
      });
      
      console.log('✅ Utilisateur mis à jour avec le téléphone:', updatedUser.email, updatedUser.phone);
    } else {
      console.log('❌ Aucun utilisateur trouvé');
    }
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateUserWithPhone();