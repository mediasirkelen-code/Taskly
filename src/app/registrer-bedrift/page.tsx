"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { registerBusiness } from "@/lib/actions/business";
import { lookupBrreg, type BrregResult } from "@/lib/actions/brreg";
import {
  verifyBusinessIdentity,
  type VerificationResult,
} from "@/lib/actions/verify-business";
import { categoryGroups, type CategoryGroup } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";
import { PostalCodeInput } from "@/components/ui/postal-code-input";
import { ServiceAreaSelector } from "@/components/ui/service-area-selector";
import {
  Loader2,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Pencil,
  MapPin,
  Building2,
  CheckCircle,
  Briefcase,
  Search,
  X,
  Lock,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

const TOTAL_STEPS = 5;

const STEP_META = [
  { label: "Bedrift", icon: Building2 },
  { label: "Verifisering", icon: ShieldCheck },
  { label: "Tjenester", icon: Briefcase },
  { label: "Sted", icon: MapPin },
  { label: "Bekreft", icon: CheckCircle },
];

const SESSION_STORAGE_KEY = "taskly_registrer_bedrift_state";

interface WizardPersistedState {
  step: number;
  companyName: string;
  orgNumber: string;
  description: string;
  selectedCategories: string[];
  city: string;
  postalCode: string;
  address: string;
  brregLocked: boolean;
  pendingCriiptoCallback: boolean;
}

export default function RegistrerBedriftPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [companyName, setCompanyName] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");

  // Visit address (besøksadresse) state
  const [visitPostalCode, setVisitPostalCode] = useState("");
  const [visitCity, setVisitCity] = useState("");
  const [visitAddress, setVisitAddress] = useState("");

  // Service area state
  const [serviceAreaPostalCodes, setServiceAreaPostalCodes] = useState<string[]>([]);

  // Brreg state
  const [brregLooking, setBrregLooking] = useState(false);
  const [brregLocked, setBrregLocked] = useState(false);
  const [brregError, setBrregError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Category UX state
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [categorySearch, setCategorySearch] = useState("");

  // Verification state (Step 2)
  const [verificationResult, setVerificationResult] =
    useState<VerificationResult | null>(null);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(
    null
  );
  const criiptoInitRef = useRef(false);

  // Restore state from sessionStorage on mount (for mobile redirect flow)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!saved) return;

      const state: WizardPersistedState = JSON.parse(saved);
      setCompanyName(state.companyName);
      setOrgNumber(state.orgNumber);
      setDescription(state.description);
      setSelectedCategories(state.selectedCategories);
      setCity(state.city);
      setPostalCode(state.postalCode);
      setAddress(state.address);
      setBrregLocked(state.brregLocked);

      // Check for Criipto callback in URL
      if (state.pendingCriiptoCallback) {
        setStep(2);
        handleCriiptoCallback(state.orgNumber);
      } else {
        setStep(state.step);
      }

      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore parse errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Criipto OIDC callback from URL hash/params
  async function handleCriiptoCallback(org: string) {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const idToken = params.get("id_token");

    // Also check query params (for code flow)
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get("error");

    // Clean up URL
    window.history.replaceState(null, "", window.location.pathname);

    if (errorParam) {
      setVerificationError(
        errorParam === "access_denied"
          ? "Verifisering ble avbrutt."
          : "Feil under verifisering. Prøv igjen."
      );
      return;
    }

    if (!idToken) return;

    setVerificationLoading(true);
    setVerificationError(null);

    try {
      const result = await verifyBusinessIdentity(idToken, org);
      setVerificationResult(result);
      if (!result.verified) {
        setVerificationError(result.reason);
      }
    } catch {
      setVerificationError("Noe gikk galt under verifisering. Prøv igjen.");
    } finally {
      setVerificationLoading(false);
    }
  }

  // Initialize Criipto auth
  async function startCriiptoAuth(acrValues: string) {
    const domain = process.env.NEXT_PUBLIC_CRIIPTO_DOMAIN;
    const clientId = process.env.NEXT_PUBLIC_CRIIPTO_CLIENT_ID;

    if (!domain || !clientId) {
      setVerificationError(
        "Identitetsverifisering er ikke konfigurert. Kontakt support."
      );
      return;
    }

    // Save wizard state before redirect
    const wizardState: WizardPersistedState = {
      step: 2,
      companyName,
      orgNumber,
      description,
      selectedCategories,
      city,
      postalCode,
      address,
      brregLocked,
      pendingCriiptoCallback: true,
    };
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(wizardState));

    // Build OIDC authorization URL
    const redirectUri = `${window.location.origin}/registrer-bedrift`;
    const state = crypto.randomUUID();
    const nonce = crypto.randomUUID();

    sessionStorage.setItem("criipto_state", state);
    sessionStorage.setItem("criipto_nonce", nonce);

    const authUrl = new URL(`https://${domain}/oauth2/authorize`);
    authUrl.searchParams.set("response_type", "id_token");
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("scope", "openid");
    authUrl.searchParams.set("acr_values", acrValues);
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("nonce", nonce);
    authUrl.searchParams.set("response_mode", "fragment");

    // Try popup on desktop, fallback to redirect
    const isMobile =
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      window.innerWidth < 768;

    if (isMobile) {
      window.location.href = authUrl.toString();
    } else {
      const popup = window.open(
        authUrl.toString(),
        "criipto-auth",
        "width=500,height=700,left=200,top=100"
      );

      if (!popup) {
        // Popup blocked — fallback to redirect
        window.location.href = authUrl.toString();
        return;
      }

      // Poll for popup result
      setVerificationLoading(true);
      const interval = setInterval(async () => {
        try {
          if (popup.closed) {
            clearInterval(interval);
            setVerificationLoading(false);
            // Remove saved state since we're not redirecting
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            return;
          }

          const popupUrl = popup.location.href;
          if (popupUrl.includes("/registrer-bedrift")) {
            clearInterval(interval);
            popup.close();
            sessionStorage.removeItem(SESSION_STORAGE_KEY);

            // Extract id_token from popup URL hash
            const popupHash = popup.location.hash;
            const popupParams = new URLSearchParams(
              popupHash.replace(/^#/, "")
            );
            const token = popupParams.get("id_token");
            const popupError = popupParams.get("error");

            if (popupError) {
              setVerificationLoading(false);
              setVerificationError(
                popupError === "access_denied"
                  ? "Verifisering ble avbrutt."
                  : "Feil under verifisering. Prøv igjen."
              );
              return;
            }

            if (token) {
              try {
                const result = await verifyBusinessIdentity(token, orgNumber);
                setVerificationResult(result);
                if (!result.verified) {
                  setVerificationError(result.reason);
                }
              } catch {
                setVerificationError(
                  "Noe gikk galt under verifisering. Prøv igjen."
                );
              }
            }
            setVerificationLoading(false);
          }
        } catch {
          // Cross-origin — popup hasn't redirected back yet, keep polling
        }
      }, 500);
    }
  }

  // Brreg auto-lookup on 9-digit input
  const handleOrgNumberChange = useCallback(
    (value: string) => {
      const cleaned = value.replace(/\D/g, "").slice(0, 9);
      setOrgNumber(cleaned);
      setBrregError(null);

      if (brregLocked) return;

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (cleaned.length === 9) {
        debounceRef.current = setTimeout(async () => {
          setBrregLooking(true);
          setBrregError(null);
          const result: BrregResult = await lookupBrreg(cleaned);
          setBrregLooking(false);

          if (result.success) {
            setCompanyName(result.data.company_name);
            setCity(result.data.city);
            setPostalCode(result.data.postal_code);
            setAddress(result.data.address);
            setBrregLocked(true);
          } else {
            setBrregError(result.error);
          }
        }, 300);
      }
    },
    [brregLocked]
  );

  const handleClearBrreg = useCallback(() => {
    setBrregLocked(false);
    setBrregError(null);
    setCompanyName("");
    setCity("");
    setPostalCode("");
    setAddress("");
    // Also reset verification since it depends on org number
    setVerificationResult(null);
    setVerificationError(null);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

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

  function canProceed(): boolean {
    switch (step) {
      case 1:
        return (
          companyName.trim().length >= 2 &&
          /^\d{9}$/.test(orgNumber) &&
          brregLocked
        );
      case 2:
        return verificationResult?.verified === true;
      case 3:
        return selectedCategories.length > 0;
      case 4:
        return city.trim().length > 0 && /^\d{4}$/.test(postalCode) && serviceAreaPostalCodes.length > 0;
      default:
        return true;
    }
  }

  function handleNext() {
    if (!canProceed()) return;
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1);
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set("company_name", companyName);
    formData.set("org_number", orgNumber);
    formData.set("description", description);
    formData.set("city", city);
    formData.set("postal_code", postalCode);
    formData.set("address", address);
    formData.set("category_ids", JSON.stringify(selectedCategories));
    formData.set("service_area_postal_codes", JSON.stringify(serviceAreaPostalCodes));

    // Add visit address if provided
    if (visitPostalCode && visitCity) {
      formData.set("visit_postal_code", visitPostalCode);
      formData.set("visit_city", visitCity);
      formData.set("visit_address", visitAddress);
    }

    // Add verification data if verified
    if (verificationResult?.verified) {
      formData.set("verified_role", verificationResult.role);
      formData.set("verified_name", verificationResult.personName);
      formData.set("verified_bankid_id", verificationResult.uniqueUserId);
      formData.set("verification_method", verificationResult.method);
    }

    const result = await registerBusiness(formData);
    if (result?.error) {
      setError(result.error);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-[80vh] bg-sand-100">
      {/* ── Step indicator ── */}
      <div className="border-b border-sand-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-5">
          {STEP_META.map((s, i) => {
            const stepNum = i + 1;
            const isActive = step === stepNum;
            const isCompleted = step > stepNum;
            return (
              <div key={s.label} className="flex items-center gap-2 sm:gap-3">
                {i > 0 && (
                  <div
                    className={`hidden h-px w-6 sm:block sm:w-8 md:w-12 ${
                      step > i ? "bg-primary" : "bg-sand-200"
                    }`}
                  />
                )}
                <button
                  onClick={() => {
                    if (isCompleted) setStep(stepNum);
                  }}
                  disabled={!isCompleted}
                  className={`flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : isCompleted
                        ? "text-primary cursor-pointer hover:bg-primary/5"
                        : "text-muted-foreground"
                  }`}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isActive || isCompleted
                        ? "bg-primary text-white"
                        : "bg-sand-200 text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="size-3.5" strokeWidth={3} />
                    ) : (
                      stepNum
                    )}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        {error && (
          <div className="mb-6 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* ═══════════ Step 1: About the business ═══════════ */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={Building2}
              title="Fortell oss om bedriften"
              subtitle="Grunnleggende info som vises på profilen din."
            />

            <div className="space-y-5">
              {/* Org number — moved to TOP with brreg auto-lookup */}
              <div className="rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="org_number">
                    Organisasjonsnummer{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="org_number"
                      value={orgNumber}
                      onChange={(e) => handleOrgNumberChange(e.target.value)}
                      placeholder="9 siffer — slår opp automatisk"
                      maxLength={9}
                      inputMode="numeric"
                      disabled={brregLocked}
                      autoFocus
                    />
                    {brregLooking && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="size-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                    {brregLocked && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Lock className="size-4 text-primary" />
                      </div>
                    )}
                  </div>
                  {brregError && (
                    <p className="text-xs text-destructive">{brregError}</p>
                  )}
                  {brregLocked && (
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-xs text-emerald-600">
                        <ShieldCheck className="size-3.5" />
                        Funnet i Brønnøysundregistrene
                      </p>
                      <button
                        onClick={handleClearBrreg}
                        className="text-xs text-primary hover:underline cursor-pointer"
                      >
                        Endre
                      </button>
                    </div>
                  )}
                  {!brregLocked && !brregError && (
                    <p className="text-xs text-muted-foreground">
                      Påkrevd for verifisering med BankID.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="company_name">
                    Bedriftsnavn <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="company_name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="F.eks. Johansen Rør & Varme AS"
                      readOnly={brregLocked}
                      className={brregLocked ? "opacity-70" : ""}
                    />
                    {brregLocked && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Lock className="size-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Kort beskrivelse{" "}
                    <span className="text-muted-foreground font-normal">
                      (valgfritt)
                    </span>
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="F.eks. Vi er et familiedrevet rørleggerfirma med 15 års erfaring i Oslo-området..."
                    className="min-h-24 resize-none"
                  />
                </div>
              </div>
            </div>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
              isFirst
            />
          </div>
        )}

        {/* ═══════════ Step 2: Identity Verification ═══════════ */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={ShieldCheck}
              title={`Bekreft din rolle i ${companyName}`}
              subtitle="For å registrere denne bedriften, må vi bekrefte at du har en offisiell rolle i selskapet."
            />

            <div className="space-y-4">
              {/* Verification buttons */}
              {!verificationResult?.verified && (
                <div className="rounded-xl border border-sand-200 bg-white p-6 space-y-3">
                  <p className="text-sm text-muted-foreground mb-4">
                    Velg hvordan du vil verifisere identiteten din. Vi sjekker
                    deretter om du har en registrert rolle i{" "}
                    <span className="font-medium text-foreground">
                      {companyName}
                    </span>{" "}
                    via Brønnøysundregistrene.
                  </p>

                  <button
                    onClick={() =>
                      startCriiptoAuth("urn:grn:authn:no:bankid:substantial")
                    }
                    disabled={verificationLoading}
                    className="flex w-full items-center gap-4 rounded-lg border-2 border-sand-200 bg-white p-4 text-left transition-all hover:border-primary hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00315C]">
                      <span className="text-lg font-bold text-white">B</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-foreground">
                        Verifiser med BankID
                      </span>
                      <p className="text-xs text-muted-foreground">
                        Bruk BankID på mobil eller kodebrikke
                      </p>
                    </div>
                    {verificationLoading && (
                      <Loader2 className="ml-auto size-5 animate-spin text-muted-foreground" />
                    )}
                  </button>

                  <button
                    onClick={() =>
                      startCriiptoAuth("urn:grn:authn:no:vipps")
                    }
                    disabled={verificationLoading}
                    className="flex w-full items-center gap-4 rounded-lg border-2 border-sand-200 bg-white p-4 text-left transition-all hover:border-primary hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF5B24]">
                      <span className="text-lg font-bold text-white">V</span>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-foreground">
                        Verifiser med Vipps
                      </span>
                      <p className="text-xs text-muted-foreground">
                        Bruk Vipps-appen for å bekrefte identiteten din
                      </p>
                    </div>
                    {verificationLoading && (
                      <Loader2 className="ml-auto size-5 animate-spin text-muted-foreground" />
                    )}
                  </button>
                </div>
              )}

              {/* Verification error */}
              {verificationError && !verificationResult?.verified && (
                <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-destructive">
                        Verifisering mislyktes
                      </p>
                      <p className="mt-1 text-sm text-destructive/80">
                        {verificationError}
                      </p>
                      <button
                        onClick={() => {
                          setVerificationError(null);
                          setVerificationResult(null);
                        }}
                        className="mt-2 text-sm font-medium text-primary hover:underline cursor-pointer"
                      >
                        Prøv igjen
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Verification success */}
              {verificationResult?.verified && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      <ShieldCheck className="size-5 text-emerald-700" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-900">
                        Verifisert som {verificationResult.role}
                      </p>
                      <p className="mt-1 text-sm text-emerald-700">
                        {verificationResult.personName}
                        {" · "}
                        {new Date(
                          verificationResult.birthdate
                        ).toLocaleDateString("nb-NO", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </p>
                      <p className="mt-2 text-xs text-emerald-600">
                        Verifisert via{" "}
                        {verificationResult.method === "vipps"
                          ? "Vipps"
                          : "BankID"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info box */}
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Vi sjekker om din identitet matcher en person med en offisiell
                  rolle (daglig leder, styreleder, styremedlem, o.l.) i{" "}
                  <span className="font-medium text-foreground">
                    {companyName}
                  </span>
                  . Informasjonen hentes fra Brønnøysundregistrene og
                  sammenlignes med identiteten din fra BankID/Vipps.
                </p>
              </div>
            </div>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
            />
          </div>
        )}

        {/* ═══════════ Step 3: Services ═══════════ */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={Briefcase}
              title="Hvilke tjenester tilbyr dere?"
              subtitle="Velg alle som passer. Du kan endre dette senere."
            />

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Søk etter tjeneste..."
                className="pl-9 pr-9"
                autoFocus
              />
              {categorySearch && (
                <button
                  onClick={() => setCategorySearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {/* Selected pills */}
            {selectedCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedCategories.map((slug) => {
                  const cat = categoryGroups
                    .flatMap((g) => g.items)
                    .find((c) => c.slug === slug);
                  return (
                    <button
                      key={slug}
                      onClick={() => toggleCategory(slug)}
                      className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 cursor-pointer"
                    >
                      {cat?.name}
                      <X className="size-3" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Expandable groups */}
            <div className="mt-4 space-y-2">
              {filteredGroups.map((group) => {
                const isExpanded = visibleGroups.has(group.title);
                const selectedCount = selectedCountInGroup(group);
                return (
                  <div
                    key={group.title}
                    className="overflow-hidden rounded-xl border border-sand-200 bg-white transition-shadow hover:shadow-sm"
                  >
                    <button
                      onClick={() => toggleGroup(group.title)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-sand-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-foreground">
                          {group.title}
                        </span>
                        {selectedCount > 0 && (
                          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                            {selectedCount}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {group.items.length}
                        </span>
                        <ChevronDown
                          className={`size-4 text-muted-foreground transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-sand-200 bg-sand-50/50 px-3 py-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {group.items.map((cat) => {
                            const isSelected = selectedCategories.includes(
                              cat.slug
                            );
                            return (
                              <button
                                key={cat.slug}
                                onClick={() => toggleCategory(cat.slug)}
                                className={`group flex items-center gap-2.5 rounded-lg border-2 p-2.5 text-left transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-primary bg-teal-50 shadow-sm"
                                    : "border-transparent bg-white hover:border-sand-200 hover:shadow-sm"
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
                                      ? "text-primary"
                                      : "text-foreground"
                                  }`}
                                >
                                  {cat.name}
                                </span>
                                {isSelected && (
                                  <Check className="ml-auto size-3.5 shrink-0 text-primary" />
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
              <p className="mt-6 text-center text-sm text-muted-foreground">
                Ingen tjenester matcher &ldquo;{categorySearch}&rdquo;
              </p>
            )}

            <p className="mt-3 text-xs text-muted-foreground">
              {selectedCategories.length === 0
                ? "Velg minst 1 tjeneste for å fortsette"
                : `${selectedCategories.length} tjeneste(r) valgt`}
            </p>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
            />
          </div>
        )}

        {/* ═══════════ Step 4: Location ═══════════ */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={MapPin}
              title="Hvor holder dere til?"
              subtitle="Adresse, besøksadresse og dekningsområde."
            />

            <div className="space-y-5">
              {/* Section 1: Offisiell adresse (fra Brønnøysundregistrene) */}
              {brregLocked && (
                <div className="rounded-xl border border-sand-200 bg-white p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Lock className="size-4 text-muted-foreground" />
                    <h3 className="text-sm font-semibold text-foreground">
                      Offisiell adresse
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <ShieldCheck className="size-3" />
                      Brønnøysundregistrene
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Poststed</Label>
                      <div className="relative">
                        <Input
                          value={city}
                          readOnly
                          className="opacity-70 bg-muted"
                          tabIndex={-1}
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Postnummer</Label>
                      <div className="relative">
                        <Input
                          value={postalCode}
                          readOnly
                          className="opacity-70 bg-muted"
                          tabIndex={-1}
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                  {address && (
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Adresse</Label>
                      <div className="relative">
                        <Input
                          value={address}
                          readOnly
                          className="opacity-70 bg-muted"
                          tabIndex={-1}
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Section 2: Besøksadresse (valgfritt) */}
              <div className="rounded-xl border border-sand-200 bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Besøksadresse{" "}
                    <span className="text-muted-foreground font-normal">(valgfritt)</span>
                  </h3>
                  {brregLocked && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Oppgi besøksadresse hvis den er forskjellig fra den offisielle adressen
                    </p>
                  )}
                </div>
                {!brregLocked ? (
                  <>
                    {/* No Brreg data — primary address input */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">
                          By / Sted <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="F.eks. Oslo"
                          autoFocus
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="postal_code">
                          Postnummer <span className="text-destructive">*</span>
                        </Label>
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
                    <div className="space-y-2">
                      <Label htmlFor="address">
                        Adresse{" "}
                        <span className="text-muted-foreground font-normal">
                          (valgfritt)
                        </span>
                      </Label>
                      <Input
                        id="address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="F.eks. Storgata 1"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <PostalCodeInput
                      postalCode={visitPostalCode}
                      cityName={visitCity}
                      onPostalCodeChange={(pc, cn) => {
                        setVisitPostalCode(pc);
                        setVisitCity(cn);
                      }}
                    />
                    <div className="space-y-2">
                      <Label htmlFor="visit_address">
                        Adresse{" "}
                        <span className="text-muted-foreground font-normal">
                          (valgfritt)
                        </span>
                      </Label>
                      <Input
                        id="visit_address"
                        value={visitAddress}
                        onChange={(e) => setVisitAddress(e.target.value)}
                        placeholder="F.eks. Storgata 1"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Section 3: Dekningsområde */}
              <div className="rounded-xl border border-sand-200 bg-white p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Dekningsområde <span className="text-destructive">*</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Velg hvilke områder du tilbyr tjenester i
                  </p>
                </div>
                <ServiceAreaSelector
                  selectedPostalCodes={serviceAreaPostalCodes}
                  onChange={setServiceAreaPostalCodes}
                  defaultMunicipality={brregLocked ? city : undefined}
                />
                {serviceAreaPostalCodes.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Velg minst ett område for å fortsette
                  </p>
                )}
              </div>
            </div>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
            />
          </div>
        )}

        {/* ═══════════ Step 5: Review & submit ═══════════ */}
        {step === 5 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={CheckCircle}
              title="Ser alt riktig ut?"
              subtitle="Gå gjennom informasjonen før du registrerer."
            />

            <div className="space-y-4">
              <ReviewSection title="Bedrift" onEdit={() => setStep(1)}>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Building2 className="size-4 text-muted-foreground shrink-0" />
                    <span className="font-medium text-foreground">
                      {companyName}
                    </span>
                  </div>
                  {orgNumber && (
                    <div className="flex items-center gap-2 pl-6">
                      <p className="text-muted-foreground">
                        Org.nr: {orgNumber}
                      </p>
                      {brregLocked && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <ShieldCheck className="size-3" />
                          Bekreftet i Brønnøysundregistrene
                        </span>
                      )}
                    </div>
                  )}
                  {description && (
                    <p className="text-muted-foreground pl-6 line-clamp-2">
                      {description}
                    </p>
                  )}
                </div>
              </ReviewSection>

              {/* Verification review */}
              {verificationResult?.verified && (
                <ReviewSection title="Verifisering" onEdit={() => setStep(2)}>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      <ShieldCheck className="size-4 text-emerald-700" />
                    </div>
                    <div>
                      <p className="font-medium text-emerald-900">
                        {verificationResult.role}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {verificationResult.personName} · via{" "}
                        {verificationResult.method === "vipps"
                          ? "Vipps"
                          : "BankID"}
                      </p>
                    </div>
                  </div>
                </ReviewSection>
              )}

              <ReviewSection title="Tjenester" onEdit={() => setStep(3)}>
                <div className="flex flex-wrap gap-2">
                  {selectedCategories.map((slug) => {
                    const cat = categoryGroups
                      .flatMap((g) => g.items)
                      .find((c) => c.slug === slug);
                    return (
                      <span
                        key={slug}
                        className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-primary/20 px-3 py-1 text-xs font-medium text-primary"
                      >
                        <CategoryIcon
                          slug={cat?.slug ?? ""}
                          name={cat?.name ?? ""}
                          size={16}
                          className="h-4 w-4"
                        />
                        {cat?.name}
                      </span>
                    );
                  })}
                </div>
              </ReviewSection>

              <ReviewSection title="Sted" onEdit={() => setStep(4)}>
                <div className="space-y-3 text-sm">
                  {brregLocked && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Offisiell adresse</p>
                      <div className="flex items-center gap-2 text-foreground">
                        <MapPin className="size-4 text-muted-foreground shrink-0" />
                        {city} {postalCode}
                        {address && `, ${address}`}
                      </div>
                    </div>
                  )}
                  {!brregLocked && (
                    <div className="flex items-center gap-2 text-foreground">
                      <MapPin className="size-4 text-muted-foreground shrink-0" />
                      {city} {postalCode}
                      {address && `, ${address}`}
                    </div>
                  )}
                  {visitPostalCode && visitCity && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Besøksadresse</p>
                      <div className="flex items-center gap-2 text-foreground">
                        <MapPin className="size-4 text-muted-foreground shrink-0" />
                        {visitCity} {visitPostalCode}
                        {visitAddress && `, ${visitAddress}`}
                      </div>
                    </div>
                  )}
                  {serviceAreaPostalCodes.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Dekningsområde</p>
                      <p className="text-foreground">
                        {serviceAreaPostalCodes.length} postnumre valgt
                      </p>
                    </div>
                  )}
                </div>
              </ReviewSection>
            </div>

            {/* Submit */}
            <div className="mt-10 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="lg" onClick={handleBack}>
                  <ChevronLeft className="size-4" />
                  Tilbake
                </Button>
                <Button
                  variant="cta"
                  size="xl"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Registrerer...
                    </>
                  ) : (
                    "Registrer bedrift"
                  )}
                </Button>
              </div>
              <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <CheckCircle className="size-3.5 text-primary" />
                Gratis å registrere — du betaler kun for leads du velger.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function StepHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-8">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10">
        <Icon className="size-6 text-primary" />
      </div>
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function StepNav({
  onBack,
  onNext,
  nextDisabled = false,
  isFirst = false,
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  isFirst?: boolean;
}) {
  return (
    <div className="mt-10 flex items-center justify-between">
      {isFirst ? (
        <Link
          href="/"
          className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
          Avbryt
        </Link>
      ) : (
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          Tilbake
        </button>
      )}
      <Button variant="cta" size="lg" onClick={onNext} disabled={nextDisabled}>
        Neste
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-sand-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between bg-sand-50 px-5 py-3 border-b border-sand-200">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <button
          onClick={onEdit}
          className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
        >
          <Pencil className="size-3" />
          Endre
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
