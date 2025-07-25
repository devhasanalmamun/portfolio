import Image from "next/image";
import Link from "next/link";

export default function AppNavbar() {
  return (
    <section>
      <nav className="flex justify-between items-center p-4 bg-gray-100 rounded-2xl border border-gray-300 text-slate-800 min-w-xl mx-auto absolute bottom-4 left-1/2 -translate-x-1/2">
        <Image src="/assets/images/logo-hasan.png" alt="logo" width={100} height={100} className="w-20" />

        <ul className="flex gap-4">
          <li className="hover:scale-110 transition-transform duration-300">
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/about-us">About us</Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}
