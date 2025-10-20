import type { INotificationService } from "../interfaces/INotificationService.js";
import type { INotificationRepository } from "../interfaces/INotificationRepository.js";
import type { IAnnonceRepository } from "../../annonce/interfaces/IAnnonceRepository.js";

export class NotificationService implements INotificationService {
  constructor(
    private readonly notificationRepository: INotificationRepository,
    private readonly annonceRepository: IAnnonceRepository
  ) {}

  async envoyerNotificationExpiration(userId: string, annonce: any): Promise<void> {
    const joursRestants = Math.ceil((annonce.expiresAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    let message: string;
    if (joursRestants <= 1) {
      message = `🚨 URGENT : Votre annonce "${annonce.title}" expire aujourd'hui ! 
      
📅 RAPPEL : Toutes les annonces sont automatiquement supprimées chaque lundi pour renouveler les offres.

🔄 Pour continuer à vendre, republiez votre annonce maintenant - elle sera visible 7 jours de plus.
      
💡 Conseil : Republiez régulièrement vos annonces pour maximiser leur visibilité !`;
    } else {
      message = `⚠️ Votre annonce "${annonce.title}" expire dans ${joursRestants} jour(s).
      
📅 SYSTÈME : Chaque semaine (tous les lundis), toutes les annonces anciennes sont automatiquement supprimées pour faire place aux nouvelles.

🔄 ACTION REQUISE : Republiez votre annonce avant expiration pour qu'elle reste visible 7 jours de plus.
      
💼 Cela permet de garder la plateforme dynamique avec des offres fraîches !`;
    }
    
    await this.notificationRepository.creerNotification({
      userId,
      title: joursRestants <= 1 ? "🚨 Republier AUJOURD'HUI !" : "📅 Republication requise bientôt",
      message,
      type: "expiration",
      annonceId: annonce.id
    });

    console.log(`📧 Notification envoyée à l'utilisateur ${userId} pour l'annonce "${annonce.title}" (${joursRestants} jour(s) restant(s))`);
  }

  async listerNotificationsUtilisateur(userId: string): Promise<any[]> {
    return this.notificationRepository.listerNotificationsUtilisateur(userId);
  }

  async envoyerNotificationModerationPourTous(annonce: any): Promise<void> {
    const message = `📋 Une nouvelle annonce "${annonce.title}" a été soumise pour modération.
        
📝 Description : ${annonce.description}
💰 Prix : ${annonce.price}€
📅 Soumise le : ${new Date().toLocaleDateString('fr-FR')} ${new Date().toLocaleTimeString('fr-FR')}

🎯 Action requise : Vérifiez et approuvez/rejetez cette annonce depuis votre tableau de bord modérateur.`;

    await this.notificationRepository.creerNotificationPourTousLesModerateurs({
      title: "🔍 Nouvelle annonce à modérer",
      message,
      type: "moderation"
      // Pas d'annonceId pour éviter les contraintes de clé étrangère
    });
  }

  async marquerNotificationCommeVue(notificationId: string): Promise<void> {
    await this.notificationRepository.marquerCommeVue(notificationId);
  }

  async listerAnnoncesEnAttentePourModerateur(userId: string): Promise<any[]> {
    const annonces = await this.annonceRepository.findPendingModeration();

    // Pour chaque annonce, vérifier si le modérateur a vu la notification correspondante
    const annoncesAvecStatus = await Promise.all(
      annonces.map(async (annonce) => {
        // Chercher la notification de modération pour cette annonce et ce modérateur
        const notification = await this.notificationRepository.listerNotificationsModerationPourUtilisateur(userId)
          .then(notifications => notifications.find(n => n.annonceId === annonce.id));

        return {
          ...annonce,
          notificationVue: notification ? notification.isRead : false
        };
      })
    );

    return annoncesAvecStatus;
  }

  async compterNotificationsNonLues(userId: string): Promise<number> {
    return this.notificationRepository.compterNotificationsNonLues(userId);
  }

  async marquerToutesNotificationsCommeVues(userId: string): Promise<void> {
    await this.notificationRepository.marquerToutesCommeVues(userId);
  }

  async getDashboardModerator(userId: string): Promise<{
    notificationsNonLues: number;
    annoncesEnAttente: number;
    dernieresNotifications: any[];
    annoncesRecentes: any[];
  }> {
    const [notificationsNonLues, annoncesEnAttente, dernieresNotifications, annoncesRecentes] = await Promise.all([
      this.compterNotificationsNonLues(userId),
      this.annonceRepository.findPendingModeration().then(annonces => annonces.length),
      this.notificationRepository.listerNotificationsModerationPourUtilisateur(userId).then(notifications => notifications.slice(0, 5)),
      this.annonceRepository.findPendingModeration().then(annonces => annonces.slice(0, 5))
    ]);

    return {
      notificationsNonLues,
      annoncesEnAttente,
      dernieresNotifications,
      annoncesRecentes
    };
  }
}