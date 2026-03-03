"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { Search, X, MapPin } from "lucide-react";

interface ServiceAreaSelectorProps {
  selectedPostalCodes: string[];
  onChange: (postalCodes: string[]) => void;
  defaultMunicipality?: string;
}

interface PostalCode {
  postal_code: string;
  city_name: string;
  municipality: string;
}

interface MunicipalityGroup {
  municipality: string;
  codes: PostalCode[];
}

export function ServiceAreaSelector({
  selectedPostalCodes,
  onChange,
  defaultMunicipality,
}: ServiceAreaSelectorProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MunicipalityGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMeta, setSelectedMeta] = useState<
    Map<string, { municipality: string; city_name: string }>
  >(new Map());
  const containerRef = useRef<HTMLDivElement>(null);
  const supabaseRef = useRef(createClient());
  const defaultLoadedRef = useRef(false);

  // Load default municipality on mount
  useEffect(() => {
    if (!defaultMunicipality || defaultLoadedRef.current) return;
    defaultLoadedRef.current = true;

    async function loadDefault() {
      const { data } = await supabaseRef.current
        .from("postal_codes")
        .select("postal_code, city_name, municipality")
        .ilike("municipality", defaultMunicipality!);
      if (data && data.length > 0) {
        const meta = new Map(selectedMeta);
        data.forEach((d) =>
          meta.set(d.postal_code, {
            municipality: d.municipality,
            city_name: d.city_name,
          })
        );
        setSelectedMeta(meta);
        onChange(data.map((d) => d.postal_code));
      }
    }
    loadDefault();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultMunicipality]);

  // Search postal codes
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    async function search() {
      const { data } = await supabaseRef.current
        .from("postal_codes")
        .select("postal_code, city_name, municipality")
        .or(
          `postal_code.like.${q}%,city_name.ilike.%${q}%,municipality.ilike.%${q}%`
        )
        .limit(20);

      if (cancelled) return;
      setIsLoading(false);

      if (!data || data.length === 0) {
        setResults([]);
        return;
      }

      // Group by municipality
      const groups = new Map<string, PostalCode[]>();
      data.forEach((row) => {
        const existing = groups.get(row.municipality) || [];
        existing.push(row);
        groups.set(row.municipality, existing);
      });

      setResults(
        Array.from(groups.entries()).map(([municipality, codes]) => ({
          municipality,
          codes,
        }))
      );
    }

    search();
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Close on outside click or Escape
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const addSingle = useCallback(
    (code: PostalCode) => {
      if (selectedPostalCodes.includes(code.postal_code)) return;
      const meta = new Map(selectedMeta);
      meta.set(code.postal_code, {
        municipality: code.municipality,
        city_name: code.city_name,
      });
      setSelectedMeta(meta);
      onChange([...selectedPostalCodes, code.postal_code]);
    },
    [selectedPostalCodes, selectedMeta, onChange]
  );

  const addMunicipality = useCallback(
    async (municipality: string) => {
      const { data } = await supabaseRef.current
        .from("postal_codes")
        .select("postal_code, city_name, municipality")
        .ilike("municipality", municipality);
      if (!data) return;

      const meta = new Map(selectedMeta);
      const newCodes = new Set(selectedPostalCodes);
      data.forEach((d) => {
        meta.set(d.postal_code, {
          municipality: d.municipality,
          city_name: d.city_name,
        });
        newCodes.add(d.postal_code);
      });
      setSelectedMeta(meta);
      onChange(Array.from(newCodes));
    },
    [selectedPostalCodes, selectedMeta, onChange]
  );

  const removeMunicipality = useCallback(
    (municipality: string) => {
      const remaining = selectedPostalCodes.filter(
        (pc) => selectedMeta.get(pc)?.municipality !== municipality
      );
      onChange(remaining);
    },
    [selectedPostalCodes, selectedMeta, onChange]
  );

  const removeSingle = useCallback(
    (postalCode: string) => {
      onChange(selectedPostalCodes.filter((pc) => pc !== postalCode));
    },
    [selectedPostalCodes, onChange]
  );

  // Group selected codes by municipality for display
  const selectedGroups = new Map<string, string[]>();
  const ungrouped: string[] = [];
  selectedPostalCodes.forEach((pc) => {
    const meta = selectedMeta.get(pc);
    if (meta) {
      const list = selectedGroups.get(meta.municipality) || [];
      list.push(pc);
      selectedGroups.set(meta.municipality, list);
    } else {
      ungrouped.push(pc);
    }
  });

  return (
    <div className="space-y-3">
      {/* Search */}
      <div ref={containerRef} className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Søk postnummer eller sted..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => query.length >= 2 && setIsOpen(true)}
            className="pl-9"
          />
        </div>

        {/* Dropdown */}
        {isOpen && query.length >= 2 && (
          <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md max-h-64 overflow-y-auto">
            {isLoading ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Søker...
              </p>
            ) : results.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Ingen treff
              </p>
            ) : (
              results.map((group) => (
                <div key={group.municipality}>
                  <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50 flex items-center gap-1.5">
                    <MapPin className="size-3" />
                    {group.municipality} kommune
                  </div>
                  {group.codes.map((code) => (
                    <button
                      key={code.postal_code}
                      type="button"
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent transition-colors"
                      onClick={() => {
                        addSingle(code);
                        setIsOpen(false);
                        setQuery("");
                      }}
                    >
                      Legg til {code.postal_code} {code.city_name}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="w-full text-left px-3 py-1.5 text-sm font-medium text-primary hover:bg-accent transition-colors"
                    onClick={() => {
                      addMunicipality(group.municipality);
                      setIsOpen(false);
                      setQuery("");
                    }}
                  >
                    Legg til hele {group.municipality} kommune
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Selected areas */}
      {selectedPostalCodes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Legg til minst ett tjenesteområde
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {Array.from(selectedGroups.entries()).map(
          ([municipality, codes]) => (
            <Badge
              key={municipality}
              variant="secondary"
              className="gap-1.5 py-1 px-2.5 text-sm"
            >
              <MapPin className="size-3" />
              {municipality} kommune ({codes.length} postnumre)
              <button
                type="button"
                onClick={() => removeMunicipality(municipality)}
                className="ml-0.5 hover:text-destructive transition-colors"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )
        )}
        {ungrouped.map((pc) => (
          <Badge
            key={pc}
            variant="outline"
            className="gap-1 py-1 px-2.5 text-sm"
          >
            {pc}
            <button
              type="button"
              onClick={() => removeSingle(pc)}
              className="ml-0.5 hover:text-destructive transition-colors"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}
