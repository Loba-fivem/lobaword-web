import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { artForIndex, brand, localizeCategoryName } from "@/lib/brand";
import { excerpt, formatPrice } from "@/lib/format";
import type { TebexPackage } from "@/lib/tebex/types";

type Props = {
  pkg: TebexPackage;
  index?: number;
};

export function PackageCard({ pkg, index = 0 }: Props) {
  const href = `/scripts/${pkg.slug || pkg.ident}`;
  const image = pkg.image || artForIndex(index);

  return (
    <article className="package-card">
      <Link href={href} className="package-visual">
        <span className="package-badge">{localizeCategoryName(pkg.category.name)}</span>
        {pkg.discount > 0 ? (
          <span className="package-badge sale-badge">-{pkg.discount}%</span>
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={pkg.name}
          style={
            image.includes("Logo_png")
              ? { objectFit: "contain", background: "#000", padding: "1.25rem" }
              : undefined
          }
        />
      </Link>

      <div className="package-body">
        <p className="package-cat">{brand.name}</p>
        <h3>
          <Link href={href}>{pkg.name}</Link>
        </h3>
        <p className="package-desc">{excerpt(pkg.description, 110)}</p>
        <div className="package-meta">
          <p className="package-price">
            {formatPrice(pkg.total_price, pkg.currency)}
          </p>
          <AddToCartButton
            packageId={pkg.ident || String(pkg.id)}
            label="Añadir"
            className="btn btn-primary"
          />
        </div>
      </div>
    </article>
  );
}
