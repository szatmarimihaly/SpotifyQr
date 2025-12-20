import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import QRCode from "qrcode";
import { getSpotifyAccessToken, getPlaylistTracks } from "@/lib/spotify";
import { chunkArray } from "@/lib/chunks";

interface SpotifyTrack {
  song: string;
  url: string;
  album: string;
  date: string;
  author: string;
}

export async function POST(req: Request) {
  try {
    console.log("Starting DOCX generation...");
    
    const { playlistUrl } = await req.json();
    
    if (!playlistUrl) {
      return NextResponse.json({ error: "Playlist URL required" }, { status: 400 });
    }

    console.log("Playlist URL:", playlistUrl);

    const playlistId = playlistUrl.split("playlist/")[1]?.split("?")[0];
    
    if (!playlistId) {
      return NextResponse.json({ error: "Invalid playlist URL" }, { status: 400 });
    }

    console.log("Playlist ID:", playlistId);

    // Spotify
    console.log("Getting Spotify access token...");
    const token = await getSpotifyAccessToken();
    
    console.log("Fetching playlist tracks...");
    const data = await getPlaylistTracks(playlistId, token.access_token);
    
    if (!data || !data.items) {
      return NextResponse.json({ error: "Failed to fetch playlist tracks" }, { status: 500 });
    }

    console.log(`Found ${data.items.length} tracks`);
    
    const tracks: SpotifyTrack[] = data.items.map((item: any) => {
      const track = item.track;
      return {
        song: track.name,
        url: track.external_urls.spotify,
        album: track.album.name,
        date: track.album.release_date,
        author: track.artists.map((a: any) => a.name).join(", "),
      };
    });

    // 🔹 8-as darabolás
    const blocks = chunkArray(tracks, 8);
    console.log(`Created ${blocks.length} blocks`);

    // 🔹 Template betöltés
    const templatePath = path.join(
      process.cwd(),
      "templates",
      "spotify-template.docx"
    );

    console.log("Template path:", templatePath);

    if (!fs.existsSync(templatePath)) {
      return NextResponse.json({ error: "Template file not found" }, { status: 500 });
    }

    const content = fs.readFileSync(templatePath, "binary");
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    console.log("Generating QR codes and building blocks...");

    // 🔹 Blocks feltöltése placeholder-ekkel
    const renderedBlocks = await Promise.all(
      blocks.map(async (blockTracks, blockIndex) => {
        const blockData: Record<string, any> = {};
        
        for (let i = 0; i < blockTracks.length; i++) {
          const idx = i + 1;
          const t = blockTracks[i];
          
          try {
            blockData[`qr${idx}`] = await QRCode.toBuffer(t.url);
            blockData[`song${idx}`] = t.song;
            blockData[`author${idx}`] = t.author;
            blockData[`album${idx}`] = t.album;
            blockData[`date${idx}`] = t.date;
          } catch (qrError) {
            console.error(`Error generating QR code for track ${i} in block ${blockIndex}:`, qrError);
            throw new Error(`Failed to generate QR code for track: ${t.song}`);
          }
        }
        
        return blockData;
      })
    );

    console.log("Rendering document...");
    
    console.log("Logging track data for template:");

    renderedBlocks.forEach((block, blockIndex) => {
    console.log(`--- Block ${blockIndex + 1} ---`);
    for (let i = 1; i <= 8; i++) { // assuming 8 placeholders per block
        const song = block[`song${i}`];
        const author = block[`author${i}`];
        const date = block[`date${i}`];
        const qr = block[`qr${i}`];

        if (song || author || date || qr) {
        console.log(`Track ${i}:`);
        console.log(`  song: ${song}`);
        console.log(`  author: ${author}`);
        console.log(`  date: ${date}`);
        console.log(`  qr: ${qr ? `[Buffer ${qr.length} bytes]` : null}`);
        }
    }
    });


    doc.render({ blocks: renderedBlocks });

    console.log("Generating buffer...");
    const buffer = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    }) as Buffer;

    // Convert Buffer to Uint8Array for NextResponse compatibility
    const uint8Array = new Uint8Array(buffer);

    console.log("DOCX generation successful!");

    return new NextResponse(uint8Array, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="spotify-playlist.docx"`,
      },
    });
  } catch (err) {
    console.error("DOCX generation error:", err);
    
    const errorMessage = err instanceof Error ? err.message : "DOCX generation failed";
    
    return NextResponse.json(
      { error: errorMessage, details: err instanceof Error ? err.stack : String(err) },
      { status: 500 }
    );
  }
}