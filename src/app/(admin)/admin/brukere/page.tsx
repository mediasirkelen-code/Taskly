"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminDataTable, type Column } from "@/components/admin/admin-data-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Badge } from "@/components/ui/badge";

interface User {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
  is_suspended: boolean;
  created_at: string;
}

const ROLE_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "consumer", label: "Forbrukere" },
  { value: "business", label: "Bedrifter" },
  { value: "admin", label: "Admin" },
];

const STATUS_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "active", label: "Aktive" },
  { value: "suspended", label: "Suspendert" },
];

const ROLE_LABELS: Record<string, string> = {
  consumer: "Forbruker",
  business: "Bedrift",
  admin: "Admin",
};

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function BrukerePage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const limit = 20;
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, roleFilter, statusFilter]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const totalPages = Math.ceil(total / limit);

  const columns: Column<User>[] = [
    {
      key: "user",
      label: "Bruker",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
              row.role === "business"
                ? "bg-purple-100 text-purple-700"
                : "bg-slate-100 text-slate-700"
            )}
          >
            {getInitials(row.full_name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">
              {row.full_name || "Uten navn"}
            </p>
            <p className="truncate text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Rolle",
      render: (row) => (
        <Badge
          className={cn(
            "text-xs",
            row.role === "consumer" && "bg-slate-100 text-slate-700",
            row.role === "business" && "bg-purple-100 text-purple-700",
            row.role === "admin" && "bg-yellow-100 text-yellow-700"
          )}
        >
          {ROLE_LABELS[row.role] || row.role}
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) =>
        row.is_suspended ? (
          <Badge className="bg-red-100 text-red-700 text-xs">Suspendert</Badge>
        ) : (
          <Badge className="bg-green-100 text-green-700 text-xs">Aktiv</Badge>
        ),
    },
    {
      key: "created_at",
      label: "Registrert",
      render: (row) => (
        <span className="text-gray-500">
          {new Date(row.created_at).toLocaleDateString("nb-NO")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Brukere</h1>
        <p className="mt-1 text-sm text-gray-500">
          Administrer alle brukere på plattformen
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Sok etter navn eller e-post..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">Rolle:</span>
          <div className="flex gap-1">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setRoleFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                  roleFilter === f.value
                    ? "bg-slate-700 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">Status:</span>
          <div className="flex gap-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                  statusFilter === f.value
                    ? "bg-slate-700 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-slate-600" />
        </div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={users}
          keyExtractor={(row) => row.id}
          onRowClick={(row) => router.push(`/admin/brukere/${row.id}`)}
          emptyMessage="Ingen brukere funnet"
        />
      )}

      {/* Pagination */}
      {!loading && totalPages > 0 && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
