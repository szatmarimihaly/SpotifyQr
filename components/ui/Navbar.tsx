import Image from "next/image"
import Link from "next/link"
import Github from "./Github"

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between mx-10 my-6">
        <Image
            src={`/assets/spotify.svg`}
            alt="Spotify Logo"
            width={150}
            height={50}
        />
        <div className="flex items-center gap-4">
          <Link 
            href="/"
            className="bg-white text-black font-bold px-4 py-2 rounded-full transition-all duration-300 hover:bg-white/80"
          >
            Dashboard
          </Link>
          <Github/>
        </div>
    </nav>
  )
}

export default Navbar