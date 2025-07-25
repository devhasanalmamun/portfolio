import Image from "next/image";
import Link from "next/link";

const navLinks = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about-me", label: "About me" },
  { href: "/contact-me", label: "Contact me" },
];

export default function AppNavbar() {
  return (
    <section className="font-poppoins shadow-md">
      <nav className="flex justify-between items-center p-4 bg-white rounded-2xl border border-gray-200 text-slate-800 min-w-2xl mx-auto absolute bottom-4 left-1/2 -translate-x-1/2">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/assets/images/logo-hasan.png"
            alt="logo"
            loading="lazy"
            width={100}
            height={100}
            className="w-20 cursor-pointer"
          />
        </Link>

        <ul className="flex gap-4">
          {navLinks.map((link) => (
            <li key={link.label} className="hover:scale-110 transition-transform duration-300">
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
