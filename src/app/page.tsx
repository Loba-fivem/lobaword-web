import Link from "next/link";
import { Suspense } from "react";
import { HeroScriptCard } from "@/components/HeroScriptCard";
import { PackageCard } from "@/components/PackageCard";
import { artForIndex, brand, localizeCategoryName } from "@/lib/brand";
import {
  getAllPackages,
  getCategoriesWithPackages,
  isDemoMode,
} from "@/lib/tebex/client";
import type { TebexCategory, TebexPackage } from "@/lib/tebex/types";

function categoryHref(category: TebexCategory) {
  const slug = category.slug || category.name.toLowerCase().replace(/\s+/g, "-");
  return `/scripts?categoria=${encodeURIComponent(slug)}`;
}

function CategoryFeature({
  category,
  index,
  count,
  image,
}: {
  category: TebexCategory;
  index: number;
  count: number;
  image: string;
}) {
  const categoryName = localizeCategoryName(category.name);

  return (
    <Link
      href={categoryHref(category)}
      className={`category-feature${index % 2 === 1 ? " is-reversed" : ""}`}
    >
      <div className="category-feature-visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" loading="lazy" />
        <span className="category-feature-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <span className="category-feature-count">
          {count} {count === 1 ? "recurso" : "recursos"}
        </span>
      </div>
      <div className="category-feature-copy">
        <p className="eyebrow">COLECCIÓN {String(index + 1).padStart(2, "0")}</p>
        <h3>{categoryName}</h3>
        <p>
          {count === 1
            ? "Una opción directa para ampliar la experiencia de tu ciudad."
            : `Una selección de ${count} recursos para darle forma a tu ciudad y a tu comunidad.`}
        </p>
        <span className="category-feature-link">Abrir colección <span aria-hidden="true">↗</span></span>
      </div>
    </Link>
  );
}

function ProductSection({
  title,
  description,
  products,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  products: TebexPackage[];
  href: string;
  linkLabel: string;
}) {
  if (!products.length) return null;

  return (
    <section className="section product-section">
      <div className="shell">
        <div className="section-head">
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <Link href={href} className="text-link">
            {linkLabel}<span aria-hidden="true"> ↗</span>
          </Link>
        </div>
        <div className="package-grid">
          {products.map((pkg, index) => (
            <PackageCard key={pkg.ident || pkg.id} pkg={pkg} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StoreFaq() {
  return (
    <section className="section faq-section">
      <div className="shell faq-layout">
        <div>
          <p className="eyebrow">ANTES DE ELEGIR</p>
          <h2>Una compra clara, desde el primer clic.</h2>
          <p className="faq-intro">
            Consulta los detalles de cada recurso y compra con la tranquilidad de un pago gestionado por Tebex.
          </p>
          <Link href="/scripts" className="btn btn-primary">Explorar el catálogo</Link>
        </div>
        <div className="faq-list">
          <details>
            <summary>¿Con qué frameworks son compatibles?</summary>
            <p>La compatibilidad de ESX, QBCore, Qbox o modo independiente se indica en la ficha de cada producto.</p>
          </details>
          <details>
            <summary>¿Cómo recibo mi compra?</summary>
            <p>Tebex gestiona el pago y la entrega digital del recurso según la información de la tienda.</p>
          </details>
          <details>
            <summary>¿Dónde veo qué incluye cada recurso?</summary>
            <p>Abre la ficha del producto para revisar su descripción, precio y características antes de añadirlo al carrito.</p>
          </details>
        </div>
      </div>
    </section>
  );
}

async function HomeContent() {
  const [packages, categories] = await Promise.all([
    getAllPackages(),
    getCategoriesWithPackages(),
  ]);

  const featured = [...packages].sort(
    (a, b) => (b.discount || 0) - (a.discount || 0) || a.order - b.order,
  )[0];
  const popular = [...packages]
    .sort((a, b) => (b.discount || 0) - (a.discount || 0) || a.order - b.order)
    .slice(0, 3);
  const freePackages = packages.filter((pkg) => pkg.total_price === 0 || pkg.base_price === 0);
  const visibleCategories = categories
    .map((category) => ({
      category,
      packages: packages.filter((pkg) => pkg.category.id === category.id),
    }))
    .filter(({ packages: categoryPackages }) => categoryPackages.length > 0);
  const demo = isDemoMode();

  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.assets.heroBg} alt="" />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="shell hero-grid">
          <div className="hero-inner">
            <p className="hero-kicker">FiveM · ESX · QBCore · Qbox</p>
            <h1>Scripts premium<br />para tu servidor<br /><em>LobaWord</em></h1>
            <p className="hero-lead">
              Recursos, sistemas y herramientas para crear una ciudad única. Encuentra lo que necesita tu servidor y compra con seguridad a través de Tebex.
            </p>
            <div className="hero-actions">
              <Link href="/scripts" className="btn btn-primary">Explorar productos <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          {featured ? <HeroScriptCard pkg={featured} /> : null}
        </div>
      </section>

      <section className="hero-benefits" aria-label="Ventajas de la tienda">
        <div className="shell hero-benefits-grid">
          <article><span className="benefit-icon" aria-hidden="true">01</span><div><h2>Productos premium</h2><p>Recursos listos para potenciar tu servidor.</p></div></article>
          <article><span className="benefit-icon" aria-hidden="true">02</span><div><h2>Para tu framework</h2><p>Compatibilidad indicada en cada ficha.</p></div></article>
          <article><span className="benefit-icon" aria-hidden="true">03</span><div><h2>Pago seguro</h2><p>Compra gestionada por Tebex.</p></div></article>
          <article><span className="benefit-icon" aria-hidden="true">04</span><div><h2>Entrega digital</h2><p>Accede a tus compras desde la tienda.</p></div></article>
        </div>
      </section>

      {demo ? (
        <section className="section demo-section">
          <div className="shell">
            <div className="setup-banner">
              <div>
                <strong>Vista de demostración</strong>
                <p>Conecta el token público de Tebex para mostrar aquí el catálogo real de tu tienda.</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section category-section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">COLECCIONES PARA CADA CIUDAD</p>
              <h2>Tu servidor. Tu forma de jugar.</h2>
              <p>Un recorrido visual por las colecciones de LobaWord, pensado para encontrar el estilo de comunidad que buscas.</p>
            </div>
            <Link href="/scripts" className="text-link">Conoce todas las categorías <span aria-hidden="true">↗</span></Link>
          </div>
          {visibleCategories.length ? (
            <div className="category-stories">
              {visibleCategories.slice(0, 3).map(({ category, packages: categoryPackages }, index) => (
                <CategoryFeature
                  key={category.id}
                  category={category}
                  index={index}
                  count={categoryPackages.length}
                  image={category.image_url || categoryPackages[0]?.image || artForIndex(index)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>El catálogo se está preparando</h3>
              <p>Vuelve pronto para descubrir los recursos de LobaWord.</p>
            </div>
          )}
        </div>
      </section>

      <ProductSection
        title="Los favoritos de la comunidad"
        description="Descubre scripts y recursos destacados para FiveM."
        products={popular}
        href="/scripts"
        linkLabel="Ver catálogo"
      />

      {freePackages.length ? (
        <section className="free-section">
          <div className="shell free-layout">
            <div>
              <p className="eyebrow">PARA EMPEZAR</p>
              <h2>Prueba recursos gratuitos.</h2>
              <p>Explora los productos gratuitos disponibles en la tienda y encuentra el próximo añadido para tu servidor.</p>
            </div>
            <div className="free-products">
              {freePackages.slice(0, 3).map((pkg, index) => (
                <PackageCard key={pkg.ident || pkg.id} pkg={pkg} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section trust-section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow">DISEÑADO PARA TU COMUNIDAD</p>
              <h2>Todo claro antes de comprar.</h2>
            </div>
          </div>
          <div className="trust">
            <article className="trust-item"><span className="trust-number">01</span><h3>Elige con información</h3><p>Consulta compatibilidad, descripción y precio en cada ficha de producto.</p></article>
            <article className="trust-item"><span className="trust-number">02</span><h3>Compra con seguridad</h3><p>El pago se procesa a través de la plataforma Tebex de la tienda.</p></article>
            <article className="trust-item"><span className="trust-number">03</span><h3>Encuentra tu siguiente recurso</h3><p>Explora las categorías y encuentra sistemas pensados para tu servidor.</p></article>
          </div>
        </div>
      </section>

      <StoreFaq />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<section className="hero" aria-label="Cargando tienda" />}>
      <HomeContent />
    </Suspense>
  );
}
