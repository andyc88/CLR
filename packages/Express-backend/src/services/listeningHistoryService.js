import { supabase } from "../lib/supabase.js";
import { addSignedUrlsToUploadedTracks } from "./signedTrackUrlService.js";

export async function getListeningHistory(userId, limit = 50) {
  const { data, error } = await supabase
    .from("listening_hist")
    .select(
      `
      history_id,
      played_at,
      tracks (
        id,
        title,
        artists,
        album,
        genre,
        cover_art_url,
        audio_path,
        source
      )
    `
    )
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Could not load listening history: ${error.message}`);
  }

  // History stores play events, so a single uploaded track may occur many
  // times. Sign each distinct file once and reuse its URL for every event.
  const historyItems = (data ?? []).filter(
    (historyItem) =>
      historyItem.tracks?.source === "upload" &&
      historyItem.tracks.audio_path
  );
  const tracksWithUrls = await addSignedUrlsToUploadedTracks(
    historyItems.map((historyItem) => historyItem.tracks)
  );

  return historyItems
    .map((historyItem, index) => ({
      ...tracksWithUrls[index],
      historyId: historyItem.history_id,
      playedAt: historyItem.played_at
    }))
    .filter((track) => track.audioUrl);
}
