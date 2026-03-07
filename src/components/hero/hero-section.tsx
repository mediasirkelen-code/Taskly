"use client";

import Image from "next/image";
import Link from "next/link";
import { HeroRotatingWord } from "@/components/hero-rotating-word";
import { HeroAiSearch } from "@/components/hero/hero-ai-chat";

const categoryChips = [
  "Baderom",
  "Maling",
  "Elektriker",
  "Snekker",
  "Kjøkken",
  "Rørlegger",
  "Gulvlegging",
  "Flislegging",
  "Takarbeid",
  "Hagearbeid",
  "Vinduer",
  "Fasade",
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-navy-950 pb-[70px]">
      {/* Background image */}
      <Image
        src="/illustrations/hero-tools-v2.png"
        alt=""
        fill
        priority
        className="object-cover pointer-events-none"
      />
      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-navy-950/65 pointer-events-none" />

      <div className="relative mx-auto max-w-4xl px-4 pt-32 pb-14 sm:px-6 sm:pt-40 sm:pb-16 lg:px-8 lg:pt-44 lg:pb-20 text-center">
        <h1 aria-label="Finn den perfekte fagpersonen for jobben" className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.05]">
          Finn den perfekte{" "}
          <HeroRotatingWord />
          {" "}for jobben
        </h1>
        <p className="mt-5 mx-auto max-w-2xl text-xl text-navy-200 leading-relaxed">
          Beskriv jobben du trenger hjelp med og motta anbud fra
          kvalifiserte håndverkere i ditt nærområde — helt gratis.
        </p>

        {/* AI Search */}
        <div className="relative z-30 mt-8 mx-auto max-w-xl">
          <HeroAiSearch />
        </div>

        {/* Category pills */}
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          {categoryChips.map((cat) => (
            <Link
              key={cat}
              href={`/opprett-jobb?kategori=${cat.toLowerCase()}`}
              className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-lg font-bold text-navy-200 transition-colors hover:bg-coral-600 hover:border-coral-600 hover:text-white"
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Curved cream transition */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-cream rounded-t-[32px]" />
    </section>
  );
}
