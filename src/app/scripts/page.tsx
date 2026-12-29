import Link from "next/link";
import { Suspense } from "react";
import { PackageCard } from "@/components/PackageCard";
import { localizeCategoryName } from "@/lib/brand";
import { getAllPackages, getCategoriesWithPackages } from "@/lib/tebex/client";

type Props = {
  searchParams: Promise<{ categoria?: string }>;
};

export const metadata = {
  title: "Catálogo",
};

async function ScriptsCatalog({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const [packages, categories] = await Promise.all([
    getAllPackages(),
    getCategoriesWithPackages(),
  ]);

  const selected = categoria?.toLowerCase() || "todos";

  const filtered =
    selected === "todos"
      ? packages
      : packages.filter((pkg) => {
          const catSlug = pkg.category.name.toLowerCase().replace(/\s+/g, "-");
          const matchName = pkg.category.name.toLowerCase() === selected;
          const matchSlug = catSlug === selected;
          const categoryMeta = categories.find(
            (c) =>
              c.slug?.toLowerCase() === selected ||
              c.name.toLowerCase() === selected,
          );
          return (
            matchName ||
            matchSlug ||
            (categoryMeta ? pkg.category.id === categoryMeta.id : false)
          );
        });

  return (
    <>
      <div className="filters" role="list">
        <Link
          href="/scripts"
          className={`filter-chip${selected === "todos" ? " is-active" : ""}`}
        >
          Todos
        </Link>
        {categories.map((cat) => {
          const slug = cat.slug || cat.name.toLowerCase().replace(/\s+/g, "-");
          const active =
            selected === slug.toLowerCase() ||
            selected === cat.name.toLowerCase();
          return (
            <Link
              key={cat.id}
              href={`/scripts?categoria=${encodeURIComponent(slug)}`}
              className={`filter-chip${active ? " is-active" : ""}`}
            >
              {localizeCategoryName(cat.name)}
            </Link>
          );
        })}
      </div>

      {filtered.length ? (
        <div className="package-grid">
          {filtered.map((pkg, i) => (
            <PackageCard key={pkg.ident || pkg.id} pkg={pkg} index={i} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No hay scripts aquí</h2>
          <p>Prueba otra categoría o revisa tus productos en Tebex.</p>
        </div>
      )}
    </>
  );
}

export default function ScriptsPage({ searchParams }: Props) {
  return (
    <section className="section">
      <div className="shell">
        <div className="section-head">
          <div>
            <h1 className="page-title">Catálogo</h1>
            <p className="page-lead">
              Scripts, paquetes y sistemas para tu servidor. Compra segura con Tebex.
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="empty-state">Cargando catálogo…</div>}>
          <ScriptsCatalog searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
