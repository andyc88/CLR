import { API_BASE_URL } from "./api.js";

export async function fetchListeningHistory(accessToken) {
  const response = await fetch(
    `${API_BASE_URL}/api/listening-history/tracks`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Could not fetch listening history.");
  }

  return response.json();
}
