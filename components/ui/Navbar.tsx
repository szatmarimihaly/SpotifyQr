import Image from "next/image"
import Link from "next/link"

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between mx-10 my-6">
        <Image
            src={`/assets/spotify.svg`}
            alt="Spotify Logo"
            width={150}
            height={50}
        />
        <Link 
            href="/"
            className="bg-white text-black font-bold px-4 py-2 rounded-full"
        >
            Dashboard
        </Link>
    </nav>
  )
}

export default Navbar