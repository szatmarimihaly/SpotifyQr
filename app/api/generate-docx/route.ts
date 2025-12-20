import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import QRCode from "qrcode";
import JSZip from "jszip";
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
      // Extract only the year from the release date (format: YYYY-MM-DD or YYYY)
      const year = track.album.release_date.split('-')[0];
      
      return {
        song: track.name,
        url: track.external_urls.spotify,
        album: track.album.name,
        date: year, // Only the year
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

    // Read template once
    const templateContent = fs.readFileSync(templatePath, "binary");

    // Create a ZIP to hold all generated DOCX files
    const outputZip = new JSZip();

    console.log("Generating individual DOCX files for each block...");

    // Generate a separate DOCX for each block
    for (let blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
      const blockTracks = blocks[blockIndex];
      
      console.log(`\n=== Processing Block ${blockIndex + 1} ===`);

      // Create a fresh document for this block
      const zip = new PizZip(templateContent);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      // Build data for this block
      const blockData: Record<string, any> = {};

      // Also generate QR code images
      for (let i = 0; i < 8; i++) {
        const idx = i + 1;
        const t = blockTracks[i];
        
        if (t) {
          console.log(`Track ${idx}: ${t.song} by ${t.author}`);
          
          try {
            // Generate QR code as PNG buffer
            const qrBuffer = await QRCode.toBuffer(t.url, {
              width: 300,
              margin: 1,
              type: 'png',
            });
            
            // Save QR code as separate image in the ZIP
            const qrFilename = `block-${blockIndex + 1}-qr${idx}.png`;
            outputZip.file(qrFilename, qrBuffer);
            
            blockData[`qr${idx}`] = `(See ${qrFilename})`;
            blockData[`qrurl${idx}`] = t.url;
            blockData[`song${idx}`] = t.song;
            blockData[`author${idx}`] = t.author;
            blockData[`album${idx}`] = t.album;
            blockData[`date${idx}`] = t.date;
          } catch (qrError) {
            console.error(`Error generating QR code:`, qrError);
            throw new Error(`Failed to generate QR code for: ${t.song}`);
          }
        } else {
          // Empty position
          blockData[`qr${idx}`] = "";
          blockData[`qrurl${idx}`] = "";
          blockData[`song${idx}`] = "";
          blockData[`author${idx}`] = "";
          blockData[`album${idx}`] = "";
          blockData[`date${idx}`] = "";
        }
      }

      // Render this block's document
      try {
        doc.render(blockData);
        console.log(`Rendered block ${blockIndex + 1} successfully`);
      } catch (renderError) {
        console.error(`Error rendering block ${blockIndex + 1}:`, renderError);
        throw renderError;
      }

      // Generate the DOCX buffer
      const docxBuffer = doc.getZip().generate({
        type: "nodebuffer",
        compression: "DEFLATE",
      }) as Buffer;

      // Add to ZIP with numbered filename
      const filename = `spotify-playlist-block-${blockIndex + 1}.docx`;
      outputZip.file(filename, docxBuffer);
      
      console.log(`Generated: ${filename}`);
    }

    console.log("\n=== Creating ZIP file ===");

    // Generate the final ZIP
    const zipBuffer = await outputZip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
    });

    const uint8Array = new Uint8Array(zipBuffer);

    console.log("ZIP generation successful!");

    return new NextResponse(uint8Array, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="spotify-playlist-cards.zip"`,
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