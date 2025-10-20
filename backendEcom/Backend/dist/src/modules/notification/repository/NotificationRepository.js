import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export class NotificationRepository {
    async creerNotification(data) {
        await prisma.notification.create({ data });
    }
    async listerNotificationsUtilisateur(userId) {
        return prisma.notification.findMany({
            where: { userId },
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        expiresAt: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async marquerCommeVue(notificationId) {
        await prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true }
        });
    }
    async compterNotificationsNonLues(userId) {
        return prisma.notification.count({
            where: {
                userId,
                isRead: false
            }
        });
    }
    async marquerToutesCommeVues(userId) {
        await prisma.notification.updateMany({
            where: {
                userId,
                isRead: false
            },
            data: { isRead: true }
        });
    }
    async obtenirTousLesModerateurs() {
        const moderateurs = await prisma.user.findMany({
            where: { role: "MODERATOR" },
            select: { id: true }
        });
        return moderateurs.map(mod => mod.id);
    }
    async creerNotificationPourTousLesModerateurs(data) {
        const moderateurIds = await this.obtenirTousLesModerateurs();
        const notifications = moderateurIds.map(userId => ({
            userId,
            title: data.title,
            message: data.message,
            type: data.type,
            annonceId: data.annonceId || null,
        }));
        await prisma.notification.createMany({ data: notifications });
        console.log(`📢 Notification envoyée à ${moderateurIds.length} modérateur(s)`);
    }
    async listerNotificationsModerationPourUtilisateur(userId) {
        // Pour les modérateurs, on récupère toutes les notifications de modération
        return prisma.notification.findMany({
            where: {
                userId,
                type: { in: ["moderation", "expiration"] }
            },
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        expiresAt: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}
//# sourceMappingURL=NotificationRepository.js.map