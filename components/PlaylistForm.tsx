"use client";

import { useState } from "react"
import Spinner from "@/components/ui/Spinner"

export default function PlaylistForm({ onData }: { onData: (tracks: any[]) => void }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  async function handleSubmit() {
    if (!url) {
      setError("Kérlek adj meg egy URL-t");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/spotify/get-playlist-tracks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ playlistUrl: url }),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Hiba történt");
      }

      onData(data.tracks || []);
    } catch (err) {
      setError("Nem sikerült betölteni a playlistet");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center mt-10">
        {error && <p className="text-red-500 mt-2 mb-4">{error}</p>}
      <input
        className="w-200 border-2 border-gray-700 px-6 py-2 rounded-full"
        placeholder="Spotify Playlist URL here..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        disabled={loading}
      />
      
      <button
        onClick={handleSubmit}
        className="bg-white mt-10 px-8 py-2 rounded-full text-black font-semibold"
        disabled={loading}
      >
        {loading ? <Spinner /> : "GET QR"}
      </button>
    </div>
  );
}