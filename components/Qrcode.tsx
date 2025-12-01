"use client";

import { QRCodeSVG } from "qrcode.react";

export default function QRList({ tracks }: { tracks: any[] }) {
  return (
    <div className="w-full mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-10 p-4 mt-10">
      {tracks.map((t, i) => (
        <div 
            key={i} 
            className="px-4 py-10 rounded-xl text-center flex flex-col items-center gap-4 bg-white"
            style={{
                background: 'radial-gradient(circle, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%)'
            }}>
          <QRCodeSVG value={t.url} size={250} />
          <p className="mt-2 font-bold text-black text-2xl">{t.title}</p>
          <p className="text-sm text-black">{t.album}</p>
          <p className="text-black text-xl">{t.release_date}</p>
        </div>
      ))}
    </div>
  );
}
