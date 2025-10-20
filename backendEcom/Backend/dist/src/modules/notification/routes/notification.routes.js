import { Router } from "express";
import { NotificationController } from "../controller/NotificationController.js";
import { NotificationService } from "../service/NotificationService.js";
import { NotificationRepository } from "../repository/NotificationRepository.js";
import { AnnonceRepository } from "../../annonce/repository/AnnonceRepository.js";
import { verifyAccessToken } from "../../../middleware/verifyAccessToken.js";
import { isModerator } from "../../../middleware/isModerator.js";
const router = Router();
const repository = new NotificationRepository();
const annonceRepository = new AnnonceRepository();
const service = new NotificationService(repository, annonceRepository);
const controller = new NotificationController(service);
// 🔐 Routes protégées - utilisateur connecté uniquement
router.get("/", verifyAccessToken, (req, res) => controller.listerNotifications(req, res));
router.get("/count-unread", verifyAccessToken, (req, res) => controller.compterNotificationsNonLues(req, res));
router.patch("/mark-all-read", verifyAccessToken, (req, res) => controller.marquerToutesCommeVues(req, res));
router.patch("/:id/read", verifyAccessToken, (req, res) => controller.marquerCommeVue(req, res));
// 🛡️ Routes protégées - Modérateurs uniquement
router.get("/pending-annonces", verifyAccessToken, isModerator, (req, res) => controller.listerAnnoncesEnAttente(req, res));
router.get("/dashboard", verifyAccessToken, isModerator, (req, res) => controller.getDashboardModerator(req, res));
export default router;
//# sourceMappingURL=notification.routes.js.map