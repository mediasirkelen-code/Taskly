"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Settings, Users, Percent, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AdminUser {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
  is_suspended: boolean;
  created_at: string;
}

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function InnstillingerPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoteEmail, setPromoteEmail] = useState("");
  const [promoting, setPromoting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users?role=admin&limit=50");
      if (res.ok) {
        const data = await res.json();
        setAdmins(data.users);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const handlePromote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteEmail.trim()) return;

    setPromoting(true);
    setMessage(null);

    try {
      // Search for user by email
      const searchRes = await fetch(`/api/admin/users?search=${encodeURIComponent(promoteEmail.trim())}&limit=50`);
      if (!searchRes.ok) {
        setMessage({ type: "error", text: "Kunne ikke soke etter bruker" });
        return;
      }

      const searchData = await searchRes.json();
      const matchedUser = (searchData.users as AdminUser[]).find(
        (u) => u.email.toLowerCase() === promoteEmail.trim().toLowerCase()
      );

      if (!matchedUser) {
        setMessage({ type: "error", text: "Ingen bruker funnet med denne e-postadressen" });
        return;
      }

      if (matchedUser.role === "admin") {
        setMessage({ type: "error", text: "Denne brukeren er allerede admin" });
        return;
      }

      // Promote to admin
      const patchRes = await fetch(`/api/admin/users/${matchedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "change_role", role: "admin" }),
      });

      if (!patchRes.ok) {
        const errData = await patchRes.json();
        setMessage({ type: "error", text: errData.error || "Kunne ikke oppdatere rollen" });
        return;
      }

      setMessage({ type: "success", text: `${matchedUser.full_name || matchedUser.email} er naa admin` });
      setPromoteEmail("");
      fetchAdmins();
    } catch {
      setMessage({ type: "error", text: "En feil oppstod. Prov igjen." });
    } finally {
      setPromoting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Innstillinger</h1>
        <p className="mt-1 text-sm text-muted-navy">
          Plattformkonfigurasjon og admin-brukere
        </p>
      </div>

      {/* Platform configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Settings className="h-5 w-5 text-navy-600" />
            Plattformkonfigurasjon
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-navy-200 bg-navy-50/50 p-4">
              <div className="mb-1 flex items-center gap-2">
                <Percent className="h-4 w-4 text-navy-600" />
                <span className="text-sm font-medium text-muted-navy">Provisjonssats</span>
              </div>
              <p className="text-2xl font-bold text-navy-950">12%</p>
            </div>
            <div className="rounded-lg border border-navy-200 bg-navy-50/50 p-4">
              <div className="mb-1 flex items-center gap-2">
                <Users className="h-4 w-4 text-navy-600" />
                <span className="text-sm font-medium text-muted-navy">Forbruker</span>
              </div>
              <p className="text-2xl font-bold text-navy-950">Gratis</p>
              <p className="text-xs text-muted-navy">Ingen gebyr for oppdragsgivere</p>
            </div>
            <div className="rounded-lg border border-navy-200 bg-navy-50/50 p-4">
              <div className="mb-1 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-navy-600" />
                <span className="text-sm font-medium text-muted-navy">Bedrift</span>
              </div>
              <p className="text-2xl font-bold text-navy-950">Gratis</p>
              <p className="text-xs text-muted-navy">Ingen abonnement</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-navy-600" />
            Admin-brukere
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
            </div>
          ) : (
            <>
              {/* Admin list */}
              <div className="divide-y divide-navy-100 rounded-lg border border-navy-200">
                {admins.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-muted-navy">
                    Ingen admin-brukere funnet
                  </div>
                ) : (
                  admins.map((admin) => (
                    <div key={admin.id} className="flex items-center gap-3 px-4 py-3">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                          "bg-coral-100 text-coral-700"
                        )}
                      >
                        {getInitials(admin.full_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-navy-950">
                          {admin.full_name || "Uten navn"}
                        </p>
                        <p className="truncate text-xs text-muted-navy">{admin.email}</p>
                      </div>
                      <Badge className="bg-coral-100 text-coral-700 text-xs">
                        Admin
                      </Badge>
                    </div>
                  ))
                )}
              </div>

              {/* Promote form */}
              <div className="rounded-lg border border-navy-200 bg-navy-50/50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-navy-950">
                  Legg til ny admin
                </h3>
                <form onSubmit={handlePromote} className="flex gap-2">
                  <input
                    type="email"
                    placeholder="E-postadresse..."
                    value={promoteEmail}
                    onChange={(e) => setPromoteEmail(e.target.value)}
                    className="flex-1 rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 placeholder:text-muted-navy focus:border-navy-600 focus:outline-none focus:ring-1 focus:ring-navy-600"
                    required
                  />
                  <Button type="submit" size="sm" disabled={promoting}>
                    {promoting ? "Soker..." : "Gjor til admin"}
                  </Button>
                </form>
                {message && (
                  <p
                    className={cn(
                      "mt-2 text-sm",
                      message.type === "success" ? "text-navy-700" : "text-red-600"
                    )}
                  >
                    {message.text}
                  </p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
