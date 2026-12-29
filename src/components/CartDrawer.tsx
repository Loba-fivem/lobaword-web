"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { CART_DRAWER_OPEN_EVENT } from "@/lib/cart-events";
import { formatPrice } from "@/lib/format";
import type { TebexBasket } from "@/lib/tebex/types";

type Props = {
  initialBasket: TebexBasket | null;
  demo: boolean;
  loggedIn: boolean;
};

type BasketSnapshot = {
  source: TebexBasket | null;
  value: TebexBasket | null;
};

export function CartDrawer({ initialBasket, demo, loggedIn }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [snapshot, setSnapshot] = useState<BasketSnapshot>({
    source: initialBasket,
    value: initialBasket,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const basket = snapshot.source === initialBasket ? snapshot.value : initialBasket;
  const items = basket?.packages ?? [];
  const count = items.reduce((total, item) => total + item.in_basket.quantity, 0);
  const openCart = searchParams.get("openCart");
  const queryString = searchParams.toString();
  const drawerIsOpen = isOpen || openCart === "1";
  const displayError = error ?? (openCart === "1" ? searchParams.get("error") : null);
  const displayNotice =
    notice ?? (openCart === "1" && searchParams.get("added") === "1"
      ? "Producto añadido al carrito."
      : null);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ basket?: TebexBasket }>).detail;
      if (detail?.basket) {
        setSnapshot({ source: initialBasket, value: detail.basket });
        setNotice("Producto añadido al carrito.");
      } else {
        setNotice(null);
      }
      setError(null);
      setIsOpen(true);
    };

    window.addEventListener(CART_DRAWER_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(CART_DRAWER_OPEN_EVENT, handleOpen);
  }, [initialBasket]);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    setError(null);
    setNotice(null);

    if (openCart === "1") {
      const nextParams = new URLSearchParams(queryString);
      nextParams.delete("openCart");
      nextParams.delete("error");
      nextParams.delete("added");
      const nextQuery = nextParams.toString();
      router.replace(`${pathname}${nextQuery ? `?${nextQuery}` : ""}`, { scroll: false });
    }
  }, [openCart, pathname, queryString, router]);

  useEffect(() => {
    if (!drawerIsOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [closeDrawer, drawerIsOpen]);

  async function removeItem(packageId: string) {
    setRemovingId(packageId);
    setError(null);

    try {
      const response = await fetch("/api/basket/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = (await response.json()) as {
        basket?: TebexBasket;
        error?: string;
      };

      if (!response.ok || !data.basket) {
        throw new Error(data.error || "No se pudo quitar el producto.");
      }

      setSnapshot({ source: initialBasket, value: data.basket });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo quitar el producto.");
    } finally {
      setRemovingId(null);
    }
  }

  return drawerIsOpen ? (
        <div className="cart-drawer-layer">
          <button
            type="button"
            className="cart-drawer-backdrop"
            aria-label="Cerrar carrito"
            onClick={closeDrawer}
          />
          <aside
            id="cart-drawer"
            ref={dialogRef}
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            tabIndex={-1}
          >
            <header className="cart-drawer-header">
              <div>
                <p className="cart-drawer-eyebrow">Tu compra</p>
                <h2 id="cart-drawer-title">Carrito <span>({count})</span></h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                className="cart-drawer-close"
                aria-label="Cerrar carrito"
                onClick={closeDrawer}
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>

            {displayNotice ? <p className="cart-drawer-notice" role="status">{displayNotice}</p> : null}
            {displayError ? <p className="form-error cart-drawer-error" role="alert">{displayError}</p> : null}

            {items.length ? (
              <>
                <div className="cart-drawer-items">
                  {items.map((item) => {
                    const packageId = String(item.id);
                    return (
                      <div className="cart-item cart-drawer-item" key={`${item.id}-${item.slug}`}>
                        <div>
                          <h3>{item.name}</h3>
                          <p>
                            x{item.in_basket.quantity} · {formatPrice(
                              item.in_basket.price * item.in_basket.quantity,
                              basket?.currency,
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost cart-drawer-remove"
                          aria-label={`Quitar ${item.name} del carrito`}
                          disabled={removingId === packageId}
                          onClick={() => void removeItem(packageId)}
                        >
                          {removingId === packageId ? "Quitando…" : "Quitar"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="cart-drawer-footer">
                  <div className="summary-row">
                    <span>Total</span>
                    <span>{formatPrice(basket?.total_price ?? 0, basket?.currency)}</span>
                  </div>
                  <CheckoutButton authorized={loggedIn} />
                  {demo ? <p className="page-lead">Modo de prueba activo.</p> : null}
                </div>
              </>
            ) : (
              <div className="cart-drawer-empty">
                <h3>Tu carrito está vacío</h3>
                <p>Añade un script y vuelve para pagar.</p>
                <Link href="/scripts" className="btn btn-primary" onClick={closeDrawer}>
                  Ver catálogo
                </Link>
              </div>
            )}
          </aside>
        </div>
      ) : null;
}

export function CartDrawerTrigger({ count }: { count: number }) {
  const [countOverride, setCountOverride] = useState<{ source: number; value: number } | null>(null);
  const visibleCount = countOverride?.source === count ? countOverride.value : count;

  useEffect(() => {
    const handleCartUpdate = (event: Event) => {
      const basket = (event as CustomEvent<{ basket?: TebexBasket }>).detail?.basket;
      if (!basket) return;
      const nextCount = basket.packages.reduce(
        (total, item) => total + item.in_basket.quantity,
        0,
      );
      setCountOverride({ source: count, value: nextCount });
    };

    window.addEventListener(CART_DRAWER_OPEN_EVENT, handleCartUpdate);
    return () => window.removeEventListener(CART_DRAWER_OPEN_EVENT, handleCartUpdate);
  }, [count]);

  return (
    <button
      type="button"
      className="cart-chip"
      aria-haspopup="dialog"
      aria-controls="cart-drawer"
      onClick={() => window.dispatchEvent(new Event(CART_DRAWER_OPEN_EVENT))}
    >
      Carrito
      <span>{visibleCount}</span>
    </button>
  );
}

export function CartDrawerOpenButton({
  children = "Carrito",
  className = "footer-cart-button",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(CART_DRAWER_OPEN_EVENT))}
    >
      {children}
    </button>
  );
}
