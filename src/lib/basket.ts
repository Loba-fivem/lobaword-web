import { cookies, headers } from "next/headers";
import {
  addPackageToBasket,
  createBasket,
  getBasket,
  getBasketAuthOptions,
  isDemoMode,
  removePackageFromBasket,
} from "@/lib/tebex/client";
import type { TebexBasket } from "@/lib/tebex/types";

export const BASKET_COOKIE = "tebex_basket_ident";
export const PENDING_PACKAGE_COOKIE = "tebex_pending_package";

export async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "127.0.0.1";
  return h.get("x-real-ip") || "127.0.0.1";
}

export async function getSiteOrigin() {
  // Prioriza la URL real desde la que entras (localhost O ngrok),
  // para que login/carrito no se rompan al mezclar dominios.
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  if (host) {
    const proto =
      h.get("x-forwarded-proto") ||
      (host.includes("localhost") || host.startsWith("127.")
        ? "http"
        : "https");
    return `${proto}://${host}`;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}

async function cookieSecure() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  const proto = h.get("x-forwarded-proto") || "";
  return (
    proto === "https" ||
    host.includes("ngrok") ||
    process.env.NODE_ENV === "production"
  );
}

export async function readBasketIdent() {
  const jar = await cookies();
  return jar.get(BASKET_COOKIE)?.value || null;
}

export async function writeBasketIdent(ident: string) {
  const jar = await cookies();
  jar.set(BASKET_COOKIE, ident, {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

function safeReturnTo(returnTo?: string) {
  if (!returnTo?.startsWith("/") || returnTo.startsWith("//")) return "/scripts";

  try {
    const url = new URL(returnTo, "https://storefront.invalid");
    return `${url.pathname}${url.search}`;
  } catch {
    return "/scripts";
  }
}

export async function setPendingPackage(
  packageId: string,
  quantity = 1,
  returnTo?: string,
) {
  const jar = await cookies();
  jar.set(
    PENDING_PACKAGE_COOKIE,
    JSON.stringify({ packageId, quantity, returnTo: safeReturnTo(returnTo) }),
    {
    httpOnly: true,
    sameSite: "lax",
    secure: await cookieSecure(),
    path: "/",
    maxAge: 60 * 30,
  });
}

export async function readPendingPackage(): Promise<{
  packageId: string;
  quantity: number;
  returnTo: string;
} | null> {
  const jar = await cookies();
  const raw = jar.get(PENDING_PACKAGE_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      packageId?: string;
      quantity?: number;
      returnTo?: string;
    };
    if (!parsed.packageId) return null;
    return {
      packageId: parsed.packageId,
      quantity: parsed.quantity || 1,
      returnTo: safeReturnTo(parsed.returnTo),
    };
  } catch {
    return null;
  }
}

export async function clearPendingPackage() {
  const jar = await cookies();
  jar.delete(PENDING_PACKAGE_COOKIE);
}

export function isBasketAuthed(basket: TebexBasket) {
  const id = (basket as TebexBasket & { username_id?: string | number | null })
    .username_id;
  const hasId =
    id !== null &&
    id !== undefined &&
    id !== "" &&
    id !== 0 &&
    id !== "0";
  return Boolean(basket.username || hasId);
}

export function getCheckoutLink(basket: TebexBasket): string | null {
  const links = basket.links as unknown;
  if (!links) return null;
  if (Array.isArray(links)) return null;
  if (typeof links === "object" && "checkout" in links) {
    const checkout = (links as { checkout?: string }).checkout;
    return checkout || null;
  }
  return null;
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function ensureBasket(): Promise<TebexBasket> {
  const existingIdent = await readBasketIdent();
  if (existingIdent) {
    const existing = await getBasket(existingIdent);
    if (existing && !existing.complete) return existing;
  }

  const origin = await getSiteOrigin();
  const basket = await createBasket({
    completeUrl: `${origin}/success`,
    cancelUrl: `${origin}/cancel`,
    ipAddress: await getClientIp(),
  });

  await writeBasketIdent(basket.ident);
  return basket;
}

export async function refreshBasket(): Promise<TebexBasket> {
  const basket = await ensureBasket();
  const fresh = await getBasket(basket.ident);
  return fresh && !fresh.complete ? fresh : basket;
}

/** Espera a que Tebex marque el basket como autenticado tras login FiveM */
export async function waitForAuthedBasket(tries = 6): Promise<TebexBasket> {
  let basket = await refreshBasket();
  for (let i = 0; i < tries; i++) {
    if (isBasketAuthed(basket)) return basket;
    await sleep(400);
    basket = await refreshBasket();
  }
  return basket;
}

export async function getCurrentBasket(): Promise<TebexBasket | null> {
  const ident = await readBasketIdent();
  if (!ident) return null;
  const basket = await getBasket(ident);
  if (!basket || basket.complete) return null;
  return basket;
}

export async function getLoginUrl(returnUrl: string) {
  const basket = await ensureBasket();
  const authOptions = await getBasketAuthOptions(basket.ident, returnUrl);
  const authUrl = authOptions?.[0]?.url;
  if (!authUrl) {
    throw new Error("No hay URL de login FiveM disponible");
  }
  return { basket, authUrl };
}

export async function addToCart(
  packageId: string,
  quantity = 1,
  returnTo = "/scripts",
) {
  const basket = await ensureBasket();

  if (!isDemoMode() && !isBasketAuthed(basket)) {
    await setPendingPackage(packageId, quantity, returnTo);
    const origin = await getSiteOrigin();
    const returnUrl = `${origin}/api/basket/resume`;
    const { authUrl } = await getLoginUrl(returnUrl);
    return {
      needsAuth: true as const,
      authUrl,
      basket,
    };
  }

  try {
    const updated = await addPackageToBasket({
      basketIdent: basket.ident,
      packageId,
      quantity,
    });
    await clearPendingPackage();
    return {
      needsAuth: false as const,
      basket: updated,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("must login") || message.includes("User must login")) {
      await setPendingPackage(packageId, quantity, returnTo);
      const origin = await getSiteOrigin();
      const returnUrl = `${origin}/api/basket/resume`;
      const { authUrl } = await getLoginUrl(returnUrl);
      return {
        needsAuth: true as const,
        authUrl,
        basket,
      };
    }
    throw error;
  }
}

/** Tras volver del login FiveM: añade el package pendiente sí o sí */
export async function resumePendingAdd() {
  const pending = await readPendingPackage();
  const origin = await getSiteOrigin();

  if (!pending) {
    return { redirectTo: `${origin}/scripts` };
  }

  const basket = await waitForAuthedBasket();

  if (!isBasketAuthed(basket)) {
    const returnUrl = `${origin}/api/basket/resume`;
    const { authUrl } = await getLoginUrl(returnUrl);
    return { redirectTo: authUrl };
  }

  try {
    await addPackageToBasket({
      basketIdent: basket.ident,
      packageId: pending.packageId,
      quantity: pending.quantity,
    });
    await clearPendingPackage();
    const returnUrl = new URL(pending.returnTo, origin);
    returnUrl.searchParams.set("openCart", "1");
    returnUrl.searchParams.set("added", "1");
    return { redirectTo: returnUrl.toString() };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo añadir el pack";
    const returnUrl = new URL(pending.returnTo, origin);
    returnUrl.searchParams.set("openCart", "1");
    returnUrl.searchParams.set("error", message);
    return {
      redirectTo: returnUrl.toString(),
    };
  }
}

export async function removeFromCart(packageId: string) {
  const basket = await ensureBasket();
  return removePackageFromBasket({
    basketIdent: basket.ident,
    packageId,
  });
}

export async function beginCheckout() {
  const basket = await refreshBasket();

  if (!basket.packages.length) {
    throw new Error("El carrito está vacío");
  }

  if (isDemoMode()) {
    return {
      url: "/success?demo=1",
      mode: "demo" as const,
    };
  }

  if (!isBasketAuthed(basket)) {
    const origin = await getSiteOrigin();
    const returnUrl = `${origin}/api/basket/go-checkout`;
    const { authUrl } = await getLoginUrl(returnUrl);
    return {
      url: authUrl,
      mode: "auth" as const,
    };
  }

  const checkout = getCheckoutLink(basket);
  if (!checkout) {
    throw new Error("No hay URL de checkout disponible");
  }

  return {
    url: checkout,
    mode: "checkout" as const,
  };
}

export async function getCheckoutUrl() {
  const basket = await refreshBasket();
  const checkout = getCheckoutLink(basket);
  if (!checkout) {
    throw new Error("No hay URL de checkout disponible");
  }
  return checkout;
}
