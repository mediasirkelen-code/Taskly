"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoryGroups } from "@/data/categories";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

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

  const totalCount = filteredGroups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  return (
    <>
      {/* Header */}
      <div className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <RevealOnScroll>
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
              Alle tjenester
            </h1>
            <p className="mt-2 text-muted-foreground">
              {totalCount} kategorier — finn riktig fagperson til jobben.
            </p>
          </RevealOnScroll>

          {/* Search */}
          <div className="mt-6 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Søk etter kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-lg border border-sand-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category groups */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filteredGroups.length === 0 && (
          <p className="text-center text-muted-foreground py-12">
            Ingen kategorier funnet for &laquo;{searchQuery}&raquo;
          </p>
        )}

        <div className="space-y-14">
          {filteredGroups.map((group) => (
            <section key={group.title}>
              <div className="flex items-baseline gap-3 mb-5">
                <h2 className="text-lg font-bold text-foreground">
                  {group.title}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {group.items.length} kategorier
                </span>
              </div>

              <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <StaggerChild key={item.slug}>
                  <Link
                    href={`/tjenester/${item.slug}`}
                    className="group flex gap-4 rounded-xl border border-sand-200 bg-white p-4 transition-all hover:border-primary/30 hover:shadow-md cursor-pointer h-full"
                  >
                    <Image
                      src={item.icon}
                      alt={item.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0"
                    />
                    <div className="min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {item.name}
                      </span>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      <span className="mt-auto pt-2 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        Se mer <ArrowRight className="size-3" />
                      </span>
                    </div>
                  </Link>
                  </StaggerChild>
                ))}
              </StaggerChildren>
            </section>
          ))}
        </div>

        {/* Bottom CTA — just a nudge, not a billboard */}
        <div className="mt-16 rounded-xl border border-sand-200 bg-sand-50 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              Vet du allerede hva du trenger?
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Hopp rett til å beskrive jobben — du får anbud innen timer.
            </p>
          </div>
          <Button variant="cta" size="lg" asChild className="shrink-0">
            <Link href="/opprett-jobb">Legg ut jobb</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
