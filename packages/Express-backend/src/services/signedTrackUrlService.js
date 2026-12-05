import { supabase } from "../lib/supabase.js";

const AUDIO_BUCKET = "audio-files";
const COVER_ART_BUCKET = "cover-art";
const SIGNED_URL_LIFETIME_SECONDS = 60 * 60;

// Signed URLs are valid for one hour, so refresh them a little early. Keeping
// this cache on the backend lets every endpoint reuse the same URLs safely.
const SIGNED_URL_CACHE_LIFETIME_MS = 55 * 60 * 1000;
const signedUrlCache = new Map();

function getCacheKey(bucket, path) {
  return `${bucket}:${path}`;
}

function getUniquePaths(paths) {
  return [...new Set(paths.filter(Boolean))];
}

function removeExpiredUrls(now) {
  for (const [key, cachedUrl] of signedUrlCache) {
    if (cachedUrl.expiresAt <= now) signedUrlCache.delete(key);
  }
}

async function getCachedSignedUrls(bucket, paths) {
  const uniquePaths = getUniquePaths(paths);
  const signedUrlsByPath = new Map();
  const pathsToSign = [];
  const now = Date.now();

  removeExpiredUrls(now);

  for (const path of uniquePaths) {
    const cachedUrl = signedUrlCache.get(getCacheKey(bucket, path));

    if (cachedUrl) {
      signedUrlsByPath.set(path, cachedUrl.url);
    } else {
      pathsToSign.push(path);
    }
  }

  if (pathsToSign.length === 0) return signedUrlsByPath;

  // Supabase can sign several paths in one request. This avoids creating a
  // separate Storage/database connection for every track or cover image.
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrls(pathsToSign, SIGNED_URL_LIFETIME_SECONDS);

  if (error) {
    throw new Error(`Could not create ${bucket} signed URLs: ${error.message}`);
  }

  for (const signedUrl of data ?? []) {
    if (!signedUrl?.path || !signedUrl?.signedUrl) continue;

    signedUrlsByPath.set(signedUrl.path, signedUrl.signedUrl);
    signedUrlCache.set(getCacheKey(bucket, signedUrl.path), {
      url: signedUrl.signedUrl,
      expiresAt: now + SIGNED_URL_CACHE_LIFETIME_MS
    });
  }

  return signedUrlsByPath;
}

export async function addSignedUrlsToUploadedTracks(tracks) {
  const [audioUrlsByPath, coverArtUrlsByPath] = await Promise.all([
    getCachedSignedUrls(
      AUDIO_BUCKET,
      tracks.map((track) => track.audio_path)
    ),
    getCachedSignedUrls(
      COVER_ART_BUCKET,
      tracks.map((track) => track.cover_art_url)
    )
  ]);

  return tracks.map((track) => {
    const audioUrl = audioUrlsByPath.get(track.audio_path);

    if (!audioUrl) {
      throw new Error(`Could not create an audio URL for ${track.id}.`);
    }

    return {
      ...track,
      recordingMbid: null,
      artist: track.artists,
      audioUrl,
      coverArtUrl: track.cover_art_url
        ? coverArtUrlsByPath.get(track.cover_art_url) ?? null
        : null
    };
  });
}

export async function addSignedUrlsToUploadedTrack(track) {
  const [trackWithUrls] = await addSignedUrlsToUploadedTracks([track]);
  return trackWithUrls;
}
