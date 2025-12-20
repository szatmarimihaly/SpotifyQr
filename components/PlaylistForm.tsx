"use client";

import { useState } from "react"
import Spinner from "@/components/ui/Spinner"
import Generate from "./ui/Generate";

export default function PlaylistForm({ onData }: { onData: (tracks: any[]) => void }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  async function handleSubmit() {
    if (!url) {
      setError("Valid URL required");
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
        throw new Error(data.error || "An error occured");
      }

      onData(data.tracks || []);
    } catch (err) {
      setError("Failed to load playlist.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center mt-10">
      {error && <p className="text-red-500 mt-2 mb-4 font-bold">{error}</p>}
      <input
        className="w-200 border-2 border-gray-700 px-6 py-2 rounded-xl shadow-sm shadow-gray-700 bg-white/5 transition-all duration-300
        focus:outline-none focus:border-gray-600 text-gray-300"
        placeholder="Public Spotify Playlist URL here..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        disabled={loading}
      />
      
      <button
        onClick={handleSubmit}
        className="bg-gray-100 mt-10 px-8 py-2 shadow-none rounded-full text-black font-semibold transition-all duration-300 hover:bg-white/80"
        disabled={loading}
      >
        {loading ? <Spinner /> : "GET QR"}
      </button>

      {url && !loading && (
        <Generate playlistUrl={url} />
      )}
    </div>
  );
}