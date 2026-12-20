import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center font-inter">
            <Link href="/" className="flex items-center gap-1">
                <Image src="/icons/logo.svg" width={34} height={34} alt="" />
                <span className="text-26 font-ibm-plex-serif font-bold text-black-1">Horizon</span>
            </Link>
            <h1 className="text-30 font-semibold text-gray-900">Page not found</h1>
            <p className="text-16 max-w-md text-gray-600">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
            <Link href="/" className="form-btn px-5 py-2.5">
                Go to Home
            </Link>
        </main>
    );
}
