export interface INotificationRepository {
    creerNotification(data: {
        userId: string;
        title: string;
        message: string;
        type: string;
        annonceId?: string;
    }): Promise<void>;
    listerNotificationsUtilisateur(userId: string): Promise<any[]>;
    marquerCommeVue(notificationId: string): Promise<void>;
    compterNotificationsNonLues(userId: string): Promise<number>;
    marquerToutesCommeVues(userId: string): Promise<void>;
    obtenirTousLesModerateurs(): Promise<string[]>;
    creerNotificationPourTousLesModerateurs(data: {
        title: string;
        message: string;
        type: string;
        annonceId?: string;
    }): Promise<void>;
    listerNotificationsModerationPourUtilisateur(userId: string): Promise<any[]>;
}
//# sourceMappingURL=INotificationRepository.d.ts.map