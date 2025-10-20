export class NotificationController {
    notificationService;
    constructor(notificationService) {
        this.notificationService = notificationService;
    }
    async listerNotifications(req, res) {
        try {
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(401).json({ error: "Utilisateur non authentifié" });
                return;
            }
            const notifications = await this.notificationService.listerNotificationsUtilisateur(userId);
            const nonLues = notifications.filter(n => !n.isRead).length;
            // Messages adaptés selon le rôle
            let message;
            if (userRole === "MODERATOR") {
                if (notifications.length === 0) {
                    message = "📋 Aucune notification de modération pour le moment";
                }
                else {
                    message = `📊 ${notifications.length} notification(s) de modération${nonLues > 0 ? ` (${nonLues} non lue(s))` : " - Toutes lues ✅"}`;
                }
            }
            else {
                if (notifications.length === 0) {
                    message = "Vous n'avez pas encore de notifications";
                }
                else {
                    message = `${notifications.length} notification(s)${nonLues > 0 ? ` (${nonLues} non lue(s))` : " - Toutes lues ✅"}`;
                }
            }
            res.json({
                notifications,
                total: notifications.length,
                nonLues,
                message
            });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors de la récupération des notifications" });
        }
    }
    async marquerCommeVue(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({ error: "ID de notification requis" });
                return;
            }
            await this.notificationService.marquerNotificationCommeVue(id);
            res.json({ message: "Notification marquée comme vue" });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors de la mise à jour de la notification" });
        }
    }
    async listerAnnoncesEnAttente(req, res) {
        try {
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(401).json({ error: "Utilisateur non authentifié" });
                return;
            }
            if (userRole !== "MODERATOR") {
                res.status(403).json({ error: "Accès réservé aux modérateurs" });
                return;
            }
            const annoncesEnAttente = await this.notificationService.listerAnnoncesEnAttentePourModerateur(userId);
            res.json({
                annonces: annoncesEnAttente,
                total: annoncesEnAttente.length,
                message: annoncesEnAttente.length > 0
                    ? `${annoncesEnAttente.length} annonce(s) en attente de modération`
                    : "Aucune annonce en attente de modération"
            });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors de la récupération des annonces en attente" });
        }
    }
    async compterNotificationsNonLues(req, res) {
        try {
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(401).json({ error: "Utilisateur non authentifié" });
                return;
            }
            const count = await this.notificationService.compterNotificationsNonLues(userId);
            // Messages adaptés selon le rôle
            let message;
            if (userRole === "MODERATOR") {
                if (count > 0) {
                    message = `🔔 ${count} notification(s) de modération non lue(s)`;
                }
                else {
                    message = "✅ Toutes les notifications de modération sont à jour";
                }
            }
            else {
                if (count > 0) {
                    message = `Vous avez ${count} notification(s) non lue(s)`;
                }
                else {
                    message = "Aucune notification non lue";
                }
            }
            res.json({
                count,
                message
            });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors du comptage des notifications non lues" });
        }
    }
    async marquerToutesCommeVues(req, res) {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                res.status(401).json({ error: "Utilisateur non authentifié" });
                return;
            }
            await this.notificationService.marquerToutesNotificationsCommeVues(userId);
            res.json({ message: "Toutes les notifications ont été marquées comme vues" });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors de la mise à jour des notifications" });
        }
    }
    async getDashboardModerator(req, res) {
        try {
            const userId = req.user?.userId;
            const userRole = req.user?.role;
            if (!userId) {
                res.status(401).json({ error: "Utilisateur non authentifié" });
                return;
            }
            if (userRole !== "MODERATOR") {
                res.status(403).json({ error: "Accès réservé aux modérateurs" });
                return;
            }
            const dashboard = await this.notificationService.getDashboardModerator(userId);
            res.json({
                ...dashboard,
                message: `Dashboard modérateur - ${dashboard.notificationsNonLues} notifications non lues, ${dashboard.annoncesEnAttente} annonces en attente`
            });
        }
        catch (error) {
            res.status(500).json({ error: "Erreur lors de la récupération du dashboard modérateur" });
        }
    }
}
//# sourceMappingURL=NotificationController.js.map