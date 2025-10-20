import type { INotificationService } from "../interfaces/INotificationService.js";
import type { INotificationRepository } from "../interfaces/INotificationRepository.js";
import type { IAnnonceRepository } from "../../annonce/interfaces/IAnnonceRepository.js";
export declare class NotificationService implements INotificationService {
    private readonly notificationRepository;
    private readonly annonceRepository;
    constructor(notificationRepository: INotificationRepository, annonceRepository: IAnnonceRepository);
    envoyerNotificationExpiration(userId: string, annonce: any): Promise<void>;
    listerNotificationsUtilisateur(userId: string): Promise<any[]>;
    envoyerNotificationModerationPourTous(annonce: any): Promise<void>;
    marquerNotificationCommeVue(notificationId: string): Promise<void>;
    listerAnnoncesEnAttentePourModerateur(userId: string): Promise<any[]>;
    compterNotificationsNonLues(userId: string): Promise<number>;
    marquerToutesNotificationsCommeVues(userId: string): Promise<void>;
    getDashboardModerator(userId: string): Promise<{
        notificationsNonLues: number;
        annoncesEnAttente: number;
        dernieresNotifications: any[];
        annoncesRecentes: any[];
    }>;
}
//# sourceMappingURL=NotificationService.d.ts.map