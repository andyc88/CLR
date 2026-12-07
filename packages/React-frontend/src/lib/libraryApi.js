import { API_BASE_URL } from "./api.js";

export async function getUserTracks(accessToken) {
  const response = await fetch(
    `${API_BASE_URL}/api/library/tracks`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error ?? "Could not load your tracks."
    );
  }

  return data;
}
