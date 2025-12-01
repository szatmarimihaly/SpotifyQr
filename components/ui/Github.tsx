import Link from "next/link"
import Image from "next/image"

const Github = () => {
  return (
    <Link
        href={`https://github.com/szatmarimihaly/SpotifyQr`}
        className="border-2 border-gray-800 rounded-full p-2 transition-all duration-300 hover:bg-gray-800"
    >
        <Image
            src={`/assets/github.svg`}
            alt="Repository of the project"
            width={24}
            height={24}
        />
    </Link>
  )
}

export default Github