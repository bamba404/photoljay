import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class AnnonceRepository {
    async createAnnonce(data) {
        await prisma.annonce.create({ data });
    }
    async findAll() {
        return prisma.annonce.findMany({
            where: { isActive: true, isModerated: true },
            include: {
                user: {
                    select: { role: true, id: true, email: true }
                }
            },
            orderBy: [
                // Priorité VIP : les annonces VIP en premier
                { isVip: 'desc' },
                // Puis par date de création (plus récent en premier)
                { createdAt: 'desc' }
            ]
        });
    }
    async findPendingModeration() {
        return prisma.annonce.findMany({
            where: {
                isActive: true,
                isModerated: false // Annonces en attente de modération
            },
            include: {
                user: {
                    select: { role: true, id: true, email: true }
                }
            },
            orderBy: [
                // Priorité VIP : les annonces VIP en premier pour traitement prioritaire
                { isVip: 'desc' },
                // Puis par ordre chronologique (plus anciennes en premier pour la modération)
                { createdAt: 'asc' }
            ]
        });
    }
    async findById(id) {
        return prisma.annonce.findUnique({ where: { id } });
    }
    async findByUserId(userId) {
        return prisma.annonce.findMany({
            where: { userId },
            include: {
                user: {
                    select: { role: true, id: true, email: true, createdAt: true }
                }
            },
            orderBy: [
                // Priorité VIP : les annonces VIP de l'utilisateur en premier
                { isVip: 'desc' },
                // Puis par date de création (plus récent en premier)
                { createdAt: 'desc' }
            ]
        });
    }
    async expireOldAnnonces() {
        await prisma.annonce.updateMany({
            where: {
                expiresAt: { lt: new Date() },
                isActive: true,
            },
            data: { isActive: false },
        });
    }
    async moderateAnnonce(id) {
        await prisma.annonce.update({
            where: { id },
            data: { isModerated: true },
        });
    }
    async rejectAnnonce(id) {
        // Supprime l'annonce rejetée de la base de données
        await prisma.annonce.delete({
            where: { id },
        });
    }
    async incrementViews(id) {
        await prisma.annonce.update({
            where: { id },
            data: { views: { increment: 1 } },
        });
    }
    async detectExpiringSoon() {
        const now = new Date();
        const threeDaysLater = new Date();
        threeDaysLater.setDate(now.getDate() + 3);
        return prisma.annonce.findMany({
            where: {
                isActive: true,
                expiresAt: {
                    gte: now,
                    lte: threeDaysLater,
                },
            },
            select: {
                id: true,
                userId: true,
                title: true,
                expiresAt: true,
            },
        });
    }
    async findAllForModeration() {
        return prisma.annonce.findMany({
            where: {
                isActive: true,
                isModerated: true // Toutes les annonces modérées et actives
            },
            include: {
                user: {
                    select: { role: true, id: true, email: true }
                }
            },
            orderBy: [
                { isVip: 'desc' }, // VIP en premier
                { createdAt: 'desc' }
            ]
        });
    }
    async toggleVipStatus(id, isVip) {
        await prisma.annonce.update({
            where: { id },
            data: { isVip },
        });
    }
}
//# sourceMappingURL=AnnonceRepository.js.map