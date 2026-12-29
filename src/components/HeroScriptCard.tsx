import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { localizeCategoryName } from "@/lib/brand";
import { excerpt, formatPrice } from "@/lib/format";
import type { TebexPackage } from "@/lib/tebex/types";

type Props = {
  pkg: TebexPackage;
};

export function HeroScriptCard({ pkg }: Props) {
  const href = `/scripts/${pkg.slug || pkg.ident}`;
  const image = "/brand/lobaword-script-workstation.png";

  return (
    <article className="hero-script">
      <Link href={href} className="hero-script-media relative">
        <span className="package-badge">Producto destacado</span>
        {pkg.discount > 0 ? (
          <span className="package-badge sale-badge">-{pkg.discount}%</span>
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={`Entorno de desarrollo con herramientas para crear scripts de FiveM: ${pkg.name}`}
        />
      </Link>

      <div className="hero-script-body">
        <p className="package-cat">{localizeCategoryName(pkg.category.name)}</p>
        <h3>
          <Link href={href}>{pkg.name}</Link>
        </h3>
        <p>{excerpt(pkg.description, 120)}</p>
        <div className="package-meta">
          <p className="package-price">
            {formatPrice(pkg.total_price, pkg.currency)}
          </p>
          <AddToCartButton
            packageId={pkg.ident || String(pkg.id)}
            label="Añadir"
          />
        </div>
      </div>
    </article>
  );
}
