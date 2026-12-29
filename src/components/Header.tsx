import Image from "next/image";
import Link from "next/link";
import { CartDrawer, CartDrawerTrigger } from "@/components/CartDrawer";
import { getCurrentBasket, isBasketAuthed } from "@/lib/basket";
import { brand, localizeCategoryName } from "@/lib/brand";
import { getCategoriesWithPackages, isDemoMode } from "@/lib/tebex/client";

export async function Header() {
  const [basket, categories] = await Promise.all([
    getCurrentBasket(),
    getCategoriesWithPackages().catch(() => []),
  ]);
  const count =
    basket?.packages.reduce((sum, item) => sum + item.in_basket.quantity, 0) ??
    0;
  const demo = isDemoMode();
  const loggedIn = basket ? isBasketAuthed(basket) : false;

  return (
    <>
      <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand" aria-label={brand.name}>
          <Image
            src={brand.assets.logo}
            alt={brand.name}
            width={1200}
            height={252}
            className="brand-logo"
            preload
          />
        </Link>

        <nav className="nav" aria-label="Principal">
          <Link href="/">Inicio</Link>
          <Link href="/scripts">Todos</Link>
          {categories.map((category) => {
            const slug =
              category.slug || category.name.toLowerCase().replace(/\s+/g, "-");

            return (
              <Link
                key={category.id}
                href={`/scripts?categoria=${encodeURIComponent(slug)}`}
              >
                {localizeCategoryName(category.name)}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          {demo ? <span className="demo-pill">Modo de prueba</span> : null}
          {loggedIn ? (
            <span className="demo-pill" style={{ color: "#2fd484", borderColor: "rgba(47,212,132,.35)", background: "rgba(47,212,132,.12)" }}>
              FiveM conectado{basket?.username ? ` · ${basket.username}` : ""}
            </span>
          ) : (
            <a href="/api/basket/login?next=/scripts" className="btn btn-secondary" style={{ padding: "0.55rem 0.95rem" }}>
              Conectar FiveM
            </a>
          )}
          <CartDrawerTrigger count={count} />
        </div>
      </div>
      </header>
      <CartDrawer initialBasket={basket} demo={demo} loggedIn={loggedIn} />
    </>
  );
}
