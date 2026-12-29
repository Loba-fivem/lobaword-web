"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CART_DRAWER_OPEN_EVENT } from "@/lib/cart-events";
import type { TebexBasket } from "@/lib/tebex/types";

type Props = {
  packageId: string;
  label?: string;
  className?: string;
};

export function AddToCartButton({
  packageId,
  label = "Añadir al carrito",
  className = "btn btn-primary",
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function onClick() {
    setError(null);
    setInfo(null);

    const host = window.location.hostname;
    if (host.includes("ngrok") || host.includes("loca.lt")) {
      setError(
        "Estás en NGROK. Abre http://localhost:3000 y añade desde ahí.",
      );
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/basket/packages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            packageId,
            quantity: 1,
            returnTo: `${window.location.pathname}${window.location.search}`,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          needsAuth?: boolean;
          authUrl?: string;
          basket?: TebexBasket;
        };

        if (!res.ok) throw new Error(data.error || "Error al añadir");

        if (data.needsAuth && data.authUrl) {
          setInfo("Te mando a login FiveM. Cuando vuelvas, el script queda en el carrito.");
          window.location.assign(data.authUrl);
          return;
        }

        setDone(true);
        if (data.basket) {
          window.dispatchEvent(
            new CustomEvent(CART_DRAWER_OPEN_EVENT, { detail: { basket: data.basket } }),
          );
        }
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al añadir");
      }
    });
  }

  return (
    <div className="action-stack">
      <button
        type="button"
        className={className}
        onClick={onClick}
        disabled={pending}
      >
        {pending ? "Espera…" : done ? "Añadido" : label}
      </button>
      {info ? <p className="page-lead">{info}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
