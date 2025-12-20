import { NextResponse } from "next/server";
import { getSpotifyAccessToken, getPlaylistTracks } from "@/lib/spotify";

export async function POST(req: Request) {
  try {
    const { playlistUrl } = await req.json();

    if (!playlistUrl) {
      return NextResponse.json(
        { success: false, error: "Playlist URL is required" },
        { status: 400 }
      );
    }

    // Extract playlist ID from URL
    const playlistId = playlistUrl.split("playlist/")[1]?.split("?")[0];

    if (!playlistId) {
      return NextResponse.json(
        { success: false, error: "Invalid playlist URL" },
        { status: 400 }
      );
    }

    // Get access token
    const tokenData = await getSpotifyAccessToken();

    if (!tokenData.access_token) {
      return NextResponse.json(
        { success: false, error: "Failed to get Spotify access token" },
        { status: 500 }
      );
    }

    // Get playlist tracks
    const tracks = await getPlaylistTracks(playlistId, tokenData.access_token);

    if (!tracks.items || !Array.isArray(tracks.items)) {
      return NextResponse.json(
        { success: false, error: "No tracks found in playlist" },
        { status: 404 }
      );
    }

    // Map tracks to required format
    const result = tracks.items.map((item: any) => {
      const track = item.track;

      return {
        title: track.name,
        url: track.external_urls.spotify,
        album: track.album.name,
        release_date: track.album.release_date,
        artist: track.artists.map((a : any) => a.name).join(", "),
      };
    });

    return NextResponse.json({ success: true, tracks: result });
  } catch (err) {
    console.error("Spotify API Error:", err);
    
    // Properly serialize error message
    const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
    
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}