import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { MediaGallery } from "@/components/MediaGallery";
import { artForIndex, brand, localizeCategoryName } from "@/lib/brand";
import { formatPrice } from "@/lib/format";
import { getAllPackages, getPackage } from "@/lib/tebex/client";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const pkg = await getPackage(slug);
  return {
    title: pkg?.name || "Script",
    description: pkg ? pkg.name : "Detalle del script",
  };
}

function formatProductDescription(description: string) {
  return description.replace(/<p>([\s\S]*?)<\/p>/gi, (paragraph) => {
    const items = paragraph
      .replace(/^<p>|<\/p>$/gi, "")
      .split(/<br\s*\/?\s*>/i)
      .map((item) => item.trim())
      .filter(Boolean);

    if (items.length < 2 || items.some((item) => !/^(?:🔹|◆|♦|•)\s*/u.test(item))) {
      return paragraph;
    }

    return `<ul>${items
      .map((item) => `<li>${item.replace(/^(?:🔹|◆|♦|•)\s*/u, "")}</li>`)
      .join("")}</ul>`;
  });
}

async function ScriptDetail({ params }: Props) {
  const { slug } = await params;
  let pkg = await getPackage(slug);

  if (!pkg) {
    const all = await getAllPackages();
    pkg =
      all.find((item) => item.slug === slug || item.ident === slug) || null;
  }

  if (!pkg) notFound();

  const image = pkg.image || artForIndex(pkg.id);

  return (
    <div className="product-detail">
      <div className="product-detail-grid">
        <div className="product-gallery-column">
          <MediaGallery name={pkg.name} image={image} media={pkg.media} />
          <Link href="/scripts" className="back-link">← Volver al catálogo</Link>
        </div>

        <section
          className="product-description"
          aria-labelledby="product-description-title"
        >
          <div className="description-card-heading">
            <p className="description-eyebrow">Detalles del recurso</p>
            <h2 id="product-description-title">Descripción</h2>
          </div>
          <div className="detail-desc" dangerouslySetInnerHTML={{ __html: formatProductDescription(pkg.description) }} />
        </section>

        <aside className="detail-panel">
          <div className="product-tags">
            <span>{localizeCategoryName(pkg.category.name)}</span>
            <span>{pkg.type === "subscription" ? "Suscripción" : "FiveM"}</span>
            {pkg.discount > 0 ? <span className="product-sale">-{pkg.discount}%</span> : null}
          </div>
          <h1>{pkg.name}</h1>
          <p className="product-subtitle">Recurso para {brand.name} · FiveM</p>
          <div className="product-price-row">
            <p className="price-lg">{formatPrice(pkg.total_price, pkg.currency)}</p>
            {pkg.discount > 0 ? <span className="product-discount">Descuento del {pkg.discount}%</span> : null}
          </div>
          <AddToCartButton
            packageId={pkg.ident || String(pkg.id)}
            label="Añadir al carrito"
            className="btn btn-primary product-add-button"
          />
          <div className="purchase-note"><span className="purchase-note-icon" aria-hidden="true">✓</span><p><strong>Compra segura</strong><br />Pago y entrega digital gestionados por Tebex.</p></div>
        </aside>
      </div>

      <div className="product-facts" aria-label="Información del producto">
        <div><span className="fact-mark" aria-hidden="true">01</span><p><small>Categoría</small><strong>{localizeCategoryName(pkg.category.name)}</strong></p></div>
        <div><span className="fact-mark" aria-hidden="true">02</span><p><small>Pago</small><strong>Checkout Tebex</strong></p></div>
        <div><span className="fact-mark" aria-hidden="true">03</span><p><small>Entrega</small><strong>Digital</strong></p></div>
        <div><span className="fact-mark" aria-hidden="true">04</span><p><small>Producto</small><strong>{pkg.type === "subscription" ? "Suscripción" : "Acceso único"}</strong></p></div>
      </div>
    </div>
  );
}

export default function ScriptDetailPage({ params }: Props) {
  return (
    <section className="section">
      <div className="shell">
        <Suspense fallback={<div className="empty-state">Cargando script…</div>}>
          <ScriptDetail params={params} />
        </Suspense>
      </div>
    </section>
  );
}
