import Form from "@/components/Form";
import Navbar from "@/components/ui/Navbar";
import Image from "next/image"


export default function Home() {
  return (
    <>
      <header>
        <Navbar/>
      </header>
      <main className="w-full mx-auto max-w-8xl flex flex-col items-center">
        <h1 className="text-4xl mt-10 font-bold">HITSTER SPOTIFY MUSIC QR</h1>
        <Form/>
      </main>
      
    </>
  );
}
