import { supabase } from "../lib/supabase.js";
import express from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { addSignedUrlsToUploadedTracks } from "../services/signedTrackUrlService.js";

const router = express.Router();

router.get("/tracks", requireAuth, async (req, res) => {
  const { data: tracks, error } = await supabase
    .from("tracks")
    .select(
      `
            id,
            source,
            title,
            artists,
            album,
            genre,
            external_url,
            cover_art_url,
            audio_path
            
        `
    )
    .eq("owner_id", req.user.id)
    .order("title");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  try {
    const tracksWithAudioUrls = await addSignedUrlsToUploadedTracks(tracks);

    res.json(tracksWithAudioUrls);
  } catch (signedUrlError) {
    console.error(
      "Could not create signed audio URLs:",
      signedUrlError
    );

    res.status(500).json({ error: signedUrlError.message });
  }
});

export default router;
