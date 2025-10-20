export interface INotificationService {
    envoyerNotificationExpiration(userId: string, annonce: any): Promise<void>;
    listerNotificationsUtilisateur(userId: string): Promise<any[]>;
    marquerNotificationCommeVue(notificationId: string): Promise<void>;
    listerAnnoncesEnAttentePourModerateur(userId: string): Promise<any[]>;
    compterNotificationsNonLues(userId: string): Promise<number>;
    marquerToutesNotificationsCommeVues(userId: string): Promise<void>;
    envoyerNotificationModerationPourTous(annonce: any): Promise<void>;
    getDashboardModerator(userId: string): Promise<{
        notificationsNonLues: number;
        annoncesEnAttente: number;
        dernieresNotifications: any[];
        annoncesRecentes: any[];
    }>;
}
//# sourceMappingURL=INotificationService.d.ts.map