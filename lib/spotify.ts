const TOKEN_URL = "https://accounts.spotify.com/api/token";

export async function getSpotifyAccessToken() {
  const basic = Buffer.from(
    process.env.SPOTIFY_CLIENT_ID + ":" + process.env.SPOTIFY_CLIENT_SECRET
  ).toString("base64");

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  
  if (!res.ok) {
    console.error("Spotify token error:", data);
    throw new Error(`Failed to get access token: ${data.error || res.status}`);
  }

  if (!res.ok) {
    console.error("Spotify token error:", data);
    throw new Error(`Failed to get access token: ${data.error || res.status}`);
  }

  return data;
}

export async function getPlaylistTracks(playlistId: string, accessToken: string) {
  const res = await fetch(
    `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to get playlist tracks: ${res.status}`);
  }

  return res.json();
}