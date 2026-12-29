import Link from "next/link";
import { CartDrawerOpenButton } from "@/components/CartDrawer";
import { brand } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div>
          <p className="footer-brand">{brand.name}</p>
          <p className="footer-copy">
            {brand.tagline}. Scripts premium con pago seguro en Tebex, actualizaciones gratuitas y entrega inmediata.
          </p>
        </div>
        <div className="footer-links">
          <Link href="/scripts">Catálogo</Link>
          <Link href="/scripts?categoria=packs">Paquetes</Link>
          <CartDrawerOpenButton />
        </div>
      </div>
    </footer>
  );
}
