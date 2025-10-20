import { PrismaClient } from "@prisma/client";
import type { INotificationRepository } from "../interfaces/INotificationRepository.js";

const prisma = new PrismaClient();

export class NotificationRepository implements INotificationRepository {
  async creerNotification(data: {
    userId: string;
    title: string;
    message: string;
    type: string;
    annonceId?: string;
  }): Promise<void> {
    await prisma.notification.create({ data });
  }

  async listerNotificationsUtilisateur(userId: string): Promise<any[]> {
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

  async marquerCommeVue(notificationId: string): Promise<void> {
    await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
  }

  async compterNotificationsNonLues(userId: string): Promise<number> {
    return prisma.notification.count({
      where: { 
        userId,
        isRead: false 
      }
    });
  }

  async marquerToutesCommeVues(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { 
        userId,
        isRead: false 
      },
      data: { isRead: true }
    });
  }

  async obtenirTousLesModerateurs(): Promise<string[]> {
    const moderateurs = await prisma.user.findMany({
      where: { role: "MODERATOR" },
      select: { id: true }
    });
    return moderateurs.map(mod => mod.id);
  }

  async creerNotificationPourTousLesModerateurs(data: {
    title: string;
    message: string;
    type: string;
    annonceId?: string;
  }): Promise<void> {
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

  async listerNotificationsModerationPourUtilisateur(userId: string): Promise<any[]> {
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