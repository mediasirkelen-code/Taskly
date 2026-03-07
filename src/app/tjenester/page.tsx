"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoryGroups } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";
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
      <div className="bg-navy-950">
        <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
          <RevealOnScroll className="text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Alle tjenester
            </h1>
            <p className="mt-3 text-lg text-navy-300">
              {totalCount} kategorier — finn riktig fagperson til jobben.
            </p>
          </RevealOnScroll>

          {/* Search */}
          <div className="mt-8 mx-auto max-w-xl">
            <div className="flex items-center gap-0 rounded-[14px] bg-white p-2 shadow-2xl shadow-black/20">
              <div className="flex flex-1 items-center gap-2.5 pl-4">
                <Search className="size-5 shrink-0 text-muted-navy" />
                <input
                  type="text"
                  placeholder="Søk etter kategori..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-base text-navy-950 outline-none placeholder:text-muted-navy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category groups */}
      <div className="bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filteredGroups.length === 0 && (
          <p className="text-center text-dim py-12">
            Ingen kategorier funnet for &laquo;{searchQuery}&raquo;
          </p>
        )}

        <div className="space-y-14">
          {filteredGroups.map((group) => (
            <section key={group.title}>
              <div className="flex items-baseline gap-3 mb-5">
                <h2 className="text-lg font-bold text-ink">
                  {group.title}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-50 px-2.5 py-0.5 text-xs font-medium text-coral-700">
                  {group.items.length} kategorier
                </span>
              </div>

              <StaggerChildren className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <StaggerChild key={item.slug}>
                  <Link
                    href={`/tjenester/${item.slug}`}
                    className="group flex gap-4 rounded-[14px] border border-sandstone bg-white p-4 transition-all hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10 cursor-pointer h-full"
                  >
                    <CategoryIcon
                      slug={item.slug}
                      name={item.name}
                      size={128}
                      className="shrink-0"
                    />
                    <div className="min-w-0 flex flex-col">
                      <span className="text-base font-semibold text-navy-950 group-hover:text-coral-600 transition-colors">
                        {item.name}
                      </span>
                      <p className="mt-1 text-sm text-dim line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      <span className="mt-auto pt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-600 opacity-0 group-hover:opacity-100 transition-opacity">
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
        <div className="mt-16 rounded-[14px] border border-sandstone bg-page p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-ink">
              Vet du allerede hva du trenger?
            </h3>
            <p className="mt-1 text-sm text-dim">
              Hopp rett til å beskrive jobben — du får anbud innen timer.
            </p>
          </div>
          <Button variant="cta" size="lg" asChild className="shrink-0">
            <Link href="/opprett-jobb">Legg ut jobb</Link>
          </Button>
        </div>
      </div>
      </div>
    </>
  );
}
