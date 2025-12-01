"use client"
import { useState } from "react"
import PlaylistForm from "@/components/PlaylistForm"
import QRList from "@/components/Qrcode";


const Form = () => {
    
    const [tracks, setTracks] = useState<any[]>([]);

  return (
    <div>
      <PlaylistForm onData={setTracks}/>

      {tracks.length > 0 && <QRList tracks={tracks}/>}

    </div>
  )
}

export default Form