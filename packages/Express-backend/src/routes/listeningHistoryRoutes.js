
import express from "express";
import { getListeningHistory } from "../services/listeningHistoryService.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/tracks", requireAuth, async (req, res) => {
    try {
        const history = await getListeningHistory(req.user.id);

        res.json(history);
    } catch (error) {
        res.status(500).json({
            error: "Could not load listening history.",
        });
    }
});

export default router;