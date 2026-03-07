"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CategoryIcon } from "@/components/ui/category-icon";
import { categoryGroups, type CategoryGroup } from "@/data/categories";
import { updateProfile, updateBusinessProfile } from "@/lib/actions/profile";
import { AvatarUpload } from "./avatar-upload";
import { PasswordSection } from "./password-section";
import { toast } from "sonner";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { lookupBrreg } from "@/lib/actions/brreg";
import type { VerificationStatus } from "@/types/database";
import {
  Loader2,
  Check,
  ChevronDown,
  Search,
  X,
  Info,
  Lock,
  ShieldCheck,
} from "lucide-react";

interface ProfileFormProps {
  profile: {
    id: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    avatar_url: string | null;
    role: string;
  };
  business?: {
    id: string;
    company_name: string;
    org_number: string | null;
    description: string | null;
    city: string | null;
    postal_code: string | null;
    verification_status?: string | null;
    rejection_reason?: string | null;
  } | null;
  businessCategories?: string[];
}

export function ProfileForm({
  profile,
  business,
  businessCategories = [],
}: ProfileFormProps) {
  const router = useRouter();
  const isBusiness = !!business;

  // Personal info state
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [savingPersonal, setSavingPersonal] = useState(false);

  // Business info state
  const [companyName, setCompanyName] = useState(business?.company_name || "");
  const [orgNumberInput, setOrgNumberInput] = useState(business?.org_number || "");
  const [description, setDescription] = useState(business?.description || "");
  const [city, setCity] = useState(business?.city || "");
  const [postalCode, setPostalCode] = useState(business?.postal_code || "");
  const [selectedCategories, setSelectedCategories] =
    useState<string[]>(businessCategories);
  const [savingBusiness, setSavingBusiness] = useState(false);

  // Org number / verification state
  const verificationStatus = (business?.verification_status ?? "none") as VerificationStatus;
  const [brregLooking, setBrregLooking] = useState(false);
  const [brregError, setBrregError] = useState<string | null>(null);
  const canEditOrgNumber = verificationStatus === "none" || verificationStatus === "rejected";

  // Category UX state
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [categorySearch, setCategorySearch] = useState("");

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  }

  function toggleGroup(title: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  const filteredGroups = useMemo(() => {
    if (!categorySearch.trim()) return categoryGroups;
    const q = categorySearch.toLowerCase();
    return categoryGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            group.title.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [categorySearch]);

  const visibleGroups = useMemo(() => {
    if (categorySearch.trim()) {
      return new Set(filteredGroups.map((g) => g.title));
    }
    return expandedGroups;
  }, [categorySearch, filteredGroups, expandedGroups]);

  function selectedCountInGroup(group: CategoryGroup) {
    return group.items.filter((i) => selectedCategories.includes(i.slug))
      .length;
  }

  async function handleSavePersonal(e: React.FormEvent) {
    e.preventDefault();
    setSavingPersonal(true);

    try {
      const formData = new FormData();
      formData.set("full_name", fullName);
      formData.set("phone", phone);

      const result = await updateProfile(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Profil oppdatert!");
      router.refresh();
    } finally {
      setSavingPersonal(false);
    }
  }

  async function handleSaveBusiness(e: React.FormEvent) {
    e.preventDefault();
    setSavingBusiness(true);

    // If org number changed and is 9 digits, do a brreg lookup first
    if (
      canEditOrgNumber &&
      orgNumberInput.length === 9 &&
      orgNumberInput !== (business?.org_number ?? "")
    ) {
      setBrregLooking(true);
      const brregResult = await lookupBrreg(orgNumberInput);
      setBrregLooking(false);
      if (!brregResult.success) {
        setBrregError(brregResult.error);
        setSavingBusiness(false);
        return;
      }
    }

    try {
      const formData = new FormData();
      formData.set("company_name", companyName);
      formData.set("description", description);
      formData.set("city", city);
      formData.set("postal_code", postalCode);
      formData.set("category_ids", JSON.stringify(selectedCategories));
      if (canEditOrgNumber) {
        formData.set("org_number", orgNumberInput);
      }

      const result = await updateBusinessProfile(formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Bedriftsprofil oppdatert!");
      router.refresh();
    } finally {
      setSavingBusiness(false);
    }
  }

  // --- Personal info card content ---
  const personalContent = (
    <form onSubmit={handleSavePersonal} className="space-y-6">
      <div className="flex justify-center">
        <AvatarUpload
          currentAvatarUrl={profile.avatar_url}
          userId={profile.id}
          fullName={fullName}
        />
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">Fullt navn</Label>
          <Input
            id="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ditt fulle navn"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">E-post</Label>
          <Input
            id="email"
            value={profile.email || ""}
            disabled
            className="opacity-60"
          />
          <p className="text-xs text-dim">
            E-postadressen kan ikke endres.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Telefon</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="F.eks. 99887766"
            inputMode="tel"
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={savingPersonal || fullName.trim().length < 2}
      >
        {savingPersonal ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Lagrer...
          </>
        ) : (
          "Lagre endringer"
        )}
      </Button>
    </form>
  );

  // --- Business info content ---
  const businessContent = business ? (
    <form onSubmit={handleSaveBusiness} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="company_name">Firmanavn</Label>
          <Input
            id="company_name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Firmanavn"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="org_number">Organisasjonsnummer</Label>
          {canEditOrgNumber ? (
            <>
              <Input
                id="org_number"
                value={orgNumberInput}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/\D/g, "").slice(0, 9);
                  setOrgNumberInput(cleaned);
                  setBrregError(null);
                }}
                placeholder="9 siffer"
                maxLength={9}
                inputMode="numeric"
              />
              {brregLooking && (
                <p className="flex items-center gap-1.5 text-xs text-dim">
                  <Loader2 className="size-3.5 animate-spin" />
                  Sjekker i Brønnøysundregistrene...
                </p>
              )}
              {brregError && (
                <p className="text-xs text-coral-700">{brregError}</p>
              )}
              {verificationStatus === "none" && !business.org_number && (
                <div className="rounded-[10px] border border-coral-200 bg-coral-50 px-3 py-2 text-xs text-coral-700">
                  Legg til org.nr. for å øke tilliten og bli verifisert.
                </div>
              )}
              {verificationStatus === "rejected" && business.rejection_reason && (
                <div className="rounded-[10px] border border-coral-200 bg-coral-50 px-3 py-2 text-xs text-coral-700">
                  <p className="font-medium">Avvisningsgrunn:</p>
                  <p>{business.rejection_reason}</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="relative">
                <Input
                  id="org_number"
                  value={business.org_number || ""}
                  disabled
                  className="opacity-70"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Lock className="size-4 text-dim" />
                </div>
              </div>
              <div className="mt-1">
                <VerificationBadge status={verificationStatus} size="sm" />
              </div>
            </>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Beskrivelse</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Beskriv bedriften din..."
            className="min-h-24 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city">By / Sted</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="F.eks. Oslo"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postal_code">Postnummer</Label>
            <Input
              id="postal_code"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="0000"
              maxLength={4}
              inputMode="numeric"
            />
          </div>
        </div>
      </div>

      {/* Category selection */}
      <div className="space-y-3">
        <Label>Tjenester</Label>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim" />
          <Input
            value={categorySearch}
            onChange={(e) => setCategorySearch(e.target.value)}
            placeholder="Søk etter tjeneste..."
            className="pl-9 pr-9"
          />
          {categorySearch && (
            <button
              type="button"
              onClick={() => setCategorySearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-ink cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Selected pills */}
        {selectedCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((slug) => {
              const cat = categoryGroups
                .flatMap((g) => g.items)
                .find((c) => c.slug === slug);
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => toggleCategory(slug)}
                  className="inline-flex items-center gap-1 rounded-full bg-navy-600/10 px-2.5 py-1 text-xs font-medium text-navy-600 transition-colors hover:bg-navy-600/20 cursor-pointer"
                >
                  {cat?.name}
                  <X className="size-3" />
                </button>
              );
            })}
          </div>
        )}

        {/* Expandable groups */}
        <div className="space-y-2">
          {filteredGroups.map((group) => {
            const isExpanded = visibleGroups.has(group.title);
            const selectedCount = selectedCountInGroup(group);
            return (
              <div
                key={group.title}
                className="overflow-hidden rounded-[14px] border border-navy-100 bg-white transition-shadow hover:shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-page cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink">
                      {group.title}
                    </span>
                    {selectedCount > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-navy-600 text-[10px] font-bold text-white">
                        {selectedCount}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-dim">
                      {group.items.length}
                    </span>
                    <ChevronDown
                      className={`size-4 text-dim transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-navy-100 bg-page/50 px-3 py-3">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {group.items.map((cat) => {
                        const isSelected = selectedCategories.includes(
                          cat.slug
                        );
                        return (
                          <button
                            key={cat.slug}
                            type="button"
                            onClick={() => toggleCategory(cat.slug)}
                            className={`group flex items-center gap-2.5 rounded-[14px] border-2 p-2.5 text-left transition-all cursor-pointer ${
                              isSelected
                                ? "border-navy-600 bg-navy-50 shadow-sm"
                                : "border-transparent bg-white hover:border-navy-100 hover:shadow-sm"
                            }`}
                          >
                            <CategoryIcon
                              slug={cat.slug}
                              name={cat.name}
                              size={32}
                              className="shrink-0"
                            />
                            <span
                              className={`text-xs font-medium leading-tight ${
                                isSelected
                                  ? "text-navy-600"
                                  : "text-ink"
                              }`}
                            >
                              {cat.name}
                            </span>
                            {isSelected && (
                              <Check className="ml-auto size-3.5 shrink-0 text-navy-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredGroups.length === 0 && (
          <p className="text-center text-sm text-dim">
            Ingen tjenester matcher &ldquo;{categorySearch}&rdquo;
          </p>
        )}

        <p className="text-xs text-dim">
          {selectedCategories.length === 0
            ? "Velg minst 1 tjeneste"
            : `${selectedCategories.length} tjeneste(r) valgt`}
        </p>
      </div>

      <Button
        type="submit"
        disabled={
          savingBusiness ||
          companyName.trim().length < 2 ||
          !city.trim() ||
          !/^\d{4}$/.test(postalCode) ||
          selectedCategories.length === 0
        }
      >
        {savingBusiness ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Lagrer...
          </>
        ) : (
          "Lagre endringer"
        )}
      </Button>
    </form>
  ) : null;

  // --- Security content ---
  const securityContent = <PasswordSection />;

  // --- Render ---
  if (!isBusiness) {
    // Consumer layout: stacked cards
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personlig informasjon</CardTitle>
            <CardDescription>
              Oppdater ditt navn, telefon og profilbilde.
            </CardDescription>
          </CardHeader>
          <CardContent>{personalContent}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sikkerhet</CardTitle>
            <CardDescription>Endre passordet ditt.</CardDescription>
          </CardHeader>
          <CardContent>{securityContent}</CardContent>
        </Card>
      </div>
    );
  }

  // Business layout: tabs
  return (
    <Tabs defaultValue="personal" className="space-y-6">
      <TabsList>
        <TabsTrigger value="personal">Personlig</TabsTrigger>
        <TabsTrigger value="business">Bedrift</TabsTrigger>
        <TabsTrigger value="security">Sikkerhet</TabsTrigger>
      </TabsList>

      <TabsContent value="personal">
        <Card>
          <CardHeader>
            <CardTitle>Personlig informasjon</CardTitle>
            <CardDescription>
              Oppdater ditt navn, telefon og profilbilde.
            </CardDescription>
          </CardHeader>
          <CardContent>{personalContent}</CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="business">
        <Card>
          <CardHeader>
            <CardTitle>Bedriftsinformasjon</CardTitle>
            <CardDescription>
              Oppdater firmanavn, beskrivelse, lokasjon og tjenester.
            </CardDescription>
          </CardHeader>
          <CardContent>{businessContent}</CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security">
        <Card>
          <CardHeader>
            <CardTitle>Sikkerhet</CardTitle>
            <CardDescription>Endre passordet ditt.</CardDescription>
          </CardHeader>
          <CardContent>{securityContent}</CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
