import { API_BASE_URL } from "./api.js";

export async function fetchListeningHistory(userId) {
  const response = await fetch(
    `${API_BASE_URL}/api/listening-history/tracks?userId=${encodeURIComponent(userId)}`,
  );

  if (!response.ok) {
    throw new Error("Could not fetch listening history.");
  }

  return response.json();
}
