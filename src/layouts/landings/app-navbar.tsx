"use client";

import { GalleryThumbnailsIcon, PhoneIcon, UserIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import React from "react";

const navLinks = [
  { href: "/portfolio", label: "Portfolio", icon: GalleryThumbnailsIcon },
  { href: "/about-me", label: "About me", icon: UserIcon },
  { href: "/contact-me", label: "Contact me", icon: PhoneIcon },
];

export default function AppNavbar() {
  const pathname = usePathname();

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
            <li
              key={link.label}
              className={cn(
                "flex items-center gap-1 font-medium transition-all duration-150 hover:scale-[1.05]",
                pathname === link.href && "font-semibold scale-[1.05]"
              )}
            >
              {React.createElement(link.icon, { className: "text-primary w-4 h-4" })}
              <Link href={link.href} className="text-gray-900">{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
