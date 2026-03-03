import Link from "next/link";
import { allCategories, type CategoryItem } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

interface CategoryGridProps {
  categories?: CategoryItem[];
  linkPattern?: "tjenester" | "opprett-jobb";
}

export function CategoryGrid({
  categories = allCategories,
  linkPattern = "tjenester",
}: CategoryGridProps) {
  function getHref(cat: CategoryItem) {
    if (linkPattern === "tjenester") return `/tjenester/${cat.slug}`;
    return `/opprett-jobb?kategori=${cat.slug}`;
  }

  return (
    <StaggerChildren className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((cat) => (
        <StaggerChild key={cat.slug}>
          <Link
            href={getHref(cat)}
            className="group flex flex-col items-center gap-3 rounded-xl border border-sand-200 bg-white p-6 transition-all hover:border-primary/40 hover:shadow-md h-full"
          >
            <CategoryIcon
              slug={cat.slug}
              name={cat.name}
              size={96}
              className="h-24 w-24"
            />
            <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
              {cat.name}
            </span>
          </Link>
        </StaggerChild>
      ))}
    </StaggerChildren>
  );
}
