"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const jobCategories = [
  { name: "Bad & Våtrom", icon: "/icons/categories/baderom.png", slug: "baderom" },
  { name: "Kjøkken", icon: "/icons/categories/kjokken.png", slug: "kjokken" },
  { name: "Gulvlegging", icon: "/icons/categories/gulvlegging.png", slug: "gulvlegging" },
  { name: "Maling", icon: "/icons/categories/maling.png", slug: "maling" },
  { name: "Rørlegger", icon: "/icons/categories/rorlegger.png", slug: "rorlegger" },
  { name: "Elektriker", icon: "/icons/categories/elektriker.png", slug: "elektriker" },
  { name: "Snekker", icon: "/icons/categories/snekker.png", slug: "snekker" },
  { name: "Takarbeid", icon: "/icons/categories/takarbeid.png", slug: "takarbeid" },
  { name: "Fasade", icon: "/icons/categories/fasade.png", slug: "fasade" },
  { name: "Hagearbeid", icon: "/icons/categories/hagearbeid.png", slug: "hagearbeid" },
  { name: "Varmesystemer", icon: "/icons/categories/varmesystemer.png", slug: "varmesystemer" },
  { name: "Flytting & Transport", icon: "/icons/categories/flytting.png", slug: "flytting" },
  { name: "Renhold", icon: "/icons/categories/renhold.png", slug: "renhold" },
  { name: "Annet", icon: "/icons/categories/annet.png", slug: "annet" },
];

const tips = [
  "Vær tydelig med hva du trenger hjelp til.",
  "Ta gjerne med omtrentlig budsjett og tidsplan.",
  "Legg ved bilder som viser oppdraget.",
];

const stepLabels = ["Velg kategori", "Beskriv jobben", "Se over"];

export default function OpprettJobbPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Hjem
        </Link>
        <span className="mx-2">&gt;</span>
        <span className="text-foreground">Legg ut jobb</span>
      </nav>

      {/* Page title */}
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        Legg ut en jobb
      </h1>

      {/* Step Indicator */}
      <div className="mt-8 mb-10">
        <div className="flex items-center">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    index === 0
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-sand-200 text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </div>
                <span
                  className={`text-sm font-medium ${
                    index === 0 ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {label}
                </span>
              </div>

              {index < stepLabels.length - 1 && (
                <div className="mx-4 h-px w-12 bg-sand-200 sm:w-20" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* Category Selection Grid */}
        <div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {jobCategories.map((category) => {
              const isSelected = selectedCategory === category.slug;
              return (
                <button
                  key={category.slug}
                  onClick={() => setSelectedCategory(category.slug)}
                  className={`group flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary bg-teal-50 shadow-sm"
                      : "border-sand-200 bg-white hover:border-primary/30 hover:shadow-sm"
                  }`}
                >
                  <Image
                    src={category.icon}
                    alt={category.name}
                    width={96}
                    height={96}
                    className="h-24 w-24"
                  />
                  <span
                    className={`text-sm font-medium ${
                      isSelected
                        ? "text-primary"
                        : "text-foreground group-hover:text-primary"
                    } transition-colors`}
                  >
                    {category.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Continue button */}
          <div className="mt-8">
            <Button
              variant="cta"
              size="lg"
              disabled={!selectedCategory}
            >
              Gå videre
            </Button>
          </div>
        </div>

        {/* Tips Sidebar */}
        <div className="hidden lg:block">
          <div className="rounded-xl border border-sand-200 overflow-hidden">
            <div className="bg-sand-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-foreground">
                Tips til oppdraget
              </h3>
            </div>
            <div className="bg-white p-5 space-y-4">
              {tips.map((tip) => (
                <div key={tip} className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
