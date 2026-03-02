"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const categoryGroups = [
  {
    title: "Oppussing",
    items: [
      { name: "Baderom", icon: "/icons/categories/baderom.svg", slug: "baderom" },
      { name: "Kjøkken", icon: "/icons/categories/kjokken.svg", slug: "kjokken" },
      { name: "Gulvlegging", icon: "/icons/categories/gulvlegging.svg", slug: "gulvlegging" },
    ],
  },
  {
    title: "Utendørs",
    items: [
      { name: "Takarbeid", icon: "/icons/categories/takarbeid.svg", slug: "takarbeid" },
      { name: "Fasade", icon: "/icons/categories/fasade.svg", slug: "fasade" },
      { name: "Hagearbeid", icon: "/icons/categories/hagearbeid.svg", slug: "hagearbeid" },
    ],
  },
  {
    title: "Installasjon",
    items: [
      { name: "Elektriker", icon: "/icons/categories/elektriker.svg", slug: "elektriker" },
      { name: "Rørlegger", icon: "/icons/categories/rorlegger.svg", slug: "rorlegger" },
      { name: "Varmesystemer", icon: "/icons/categories/varmesystemer.svg", slug: "varmesystemer" },
    ],
  },
  {
    title: "Vedlikehold",
    items: [
      { name: "Maling", icon: "/icons/categories/maling.svg", slug: "maling" },
      { name: "Renhold", icon: "/icons/categories/renhold.svg", slug: "renhold" },
      { name: "Snekker", icon: "/icons/categories/snekker.svg", slug: "snekker" },
    ],
  },
  {
    title: "Annet",
    items: [
      { name: "Flytting & Transport", icon: "/icons/categories/flytting.svg", slug: "flytting" },
      { name: "Annet", icon: "/icons/categories/annet.svg", slug: "annet" },
    ],
  },
];

export default function TjenesterPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups = categoryGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {/* Sand header area */}
      <div className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
              Alle kategorier
            </h1>
            <p className="mt-3 text-muted-foreground">
              Utforsk alle tjenestene vi tilbyr. Finn håndverkere til ditt neste prosjekt.
            </p>
          </div>

          {/* Search/Filter Bar */}
          <div className="mt-8 mx-auto max-w-2xl flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Søk etter kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-lg border border-sand-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <Button className="h-11">Søk</Button>
          </div>
        </div>
      </div>

      {/* Category Groups */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {filteredGroups.map((group) => (
            <div key={group.title}>
              <h2 className="text-lg font-semibold text-primary mb-4">
                {group.title}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {group.items.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/opprett-jobb?kategori=${item.slug}`}
                    className="group flex items-center gap-3 rounded-xl border border-sand-200 bg-white px-4 py-3 transition-all hover:border-primary/40 hover:shadow-md"
                  >
                    <Image
                      src={item.icon}
                      alt={item.name}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0"
                    />
                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      {item.name}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 border-b border-sand-200" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
