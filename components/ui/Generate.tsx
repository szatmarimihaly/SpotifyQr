"use client";

import { useState } from "react";
import Spinner from "./Spinner";

type Props = {
    playlistUrl: string;
}

export default function Generate({ playlistUrl }: Props) {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!playlistUrl) {
            setError("No playlist URL found");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const res = await fetch("/api/generate-docx", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ playlistUrl }),
            });

            if (!res.ok) {
                // Try to get the error message from the response
                const errorData = await res.json().catch(() => null);
                const errorMessage = errorData?.error || `Server error: ${res.status}`;
                throw new Error(errorMessage);
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "spotify-playlist-cards.zip";
            document.body.appendChild(a);
            a.click();

            // Clean up
            setTimeout(() => {
                a.remove();
                window.URL.revokeObjectURL(url);
            }, 100);
        } catch (err) {
            console.error("Generation error:", err);
            const errorMessage = err instanceof Error ? err.message : "Hiba történt a generálás során";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mt-10">
            <button 
                className="border-2 border-white px-4 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleGenerate}
                disabled={loading}
            >
                {loading ? <Spinner /> : "Generate Word"}
            </button>

            {error && (
                <p className="text-red-500 text-md mt-2">{error}</p>
            )}
        </div>
    );
}