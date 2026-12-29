import { artForIndex } from "@/lib/brand";
import {
  mockAddPackage,
  mockAuthOptions,
  mockCategories,
  mockCreateBasket,
  mockGetBasket,
  mockPackages,
  mockRemovePackage,
  mockWebstore,
} from "./mock";
import type {
  BasketAuthOption,
  TebexBasket,
  TebexCategory,
  TebexPackage,
  TebexWebstore,
} from "./types";

function withFallbackArt(packages: TebexPackage[]) {
  return packages.map((pkg, i) => ({
    ...pkg,
    image: pkg.image || artForIndex(i),
  }));
}

const TEBEX_API = "https://headless.tebex.io/api";

export function getPublicToken() {
  return process.env.TEBEX_PUBLIC_TOKEN?.trim() || "";
}

function getPrivateToken() {
  return (
    process.env.TEBEX_PRIVATE_TOKEN?.trim() ||
    process.env.TEBEX_SECRET_KEY?.trim() ||
    ""
  );
}

export function isDemoMode() {
  return !getPublicToken();
}

function accountUrl(path = "") {
  const token = getPublicToken();
  return `${TEBEX_API}/accounts/${token}${path}`;
}

function authHeaders(): HeadersInit {
  const publicToken = getPublicToken();
  const privateToken = getPrivateToken();
  if (!publicToken || !privateToken) return {};

  const basic = Buffer.from(`${publicToken}:${privateToken}`).toString("base64");
  return { Authorization: `Basic ${basic}` };
}

async function tebexFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Tebex API ${res.status}: ${body || res.statusText}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export async function getWebstore(): Promise<TebexWebstore> {
  if (isDemoMode()) return mockWebstore;
  const json = await tebexFetch<{ data: TebexWebstore }>(accountUrl());
  return json.data;
}

export async function getCategoriesWithPackages(): Promise<TebexCategory[]> {
  if (isDemoMode()) return mockCategories;
  const json = await tebexFetch<{ data: TebexCategory[] }>(
    accountUrl("/categories?includePackages=1"),
  );
  return json.data ?? [];
}

export async function getAllPackages(): Promise<TebexPackage[]> {
  if (isDemoMode()) return mockPackages;
  const json = await tebexFetch<{ data: TebexPackage[] }>(
    accountUrl("/packages"),
  );
  return withFallbackArt(json.data ?? []);
}

export async function getPackage(idOrIdent: string): Promise<TebexPackage | null> {
  if (isDemoMode()) {
    return (
      mockPackages.find(
        (p) =>
          p.ident === idOrIdent ||
          p.slug === idOrIdent ||
          String(p.id) === idOrIdent,
      ) ?? null
    );
  }

  try {
    const json = await tebexFetch<{ data: TebexPackage }>(
      accountUrl(`/packages/${encodeURIComponent(idOrIdent)}`),
    );
    return json.data;
  } catch {
    const packages = await getAllPackages();
    return (
      packages.find(
        (p) =>
          p.ident === idOrIdent ||
          p.slug === idOrIdent ||
          String(p.id) === idOrIdent,
      ) ?? null
    );
  }
}

export async function createBasket(input: {
  completeUrl: string;
  cancelUrl: string;
  ipAddress: string;
  username?: string;
}): Promise<TebexBasket> {
  if (isDemoMode()) return mockCreateBasket();

  const payload: Record<string, unknown> = {
    complete_url: input.completeUrl,
    cancel_url: input.cancelUrl,
    complete_auto_redirect: true,
    ip_address: input.ipAddress,
  };

  // FiveM suele identificar por username
  if (input.username) {
    payload.username = input.username;
  }

  const json = await tebexFetch<{ data: TebexBasket }>(accountUrl("/baskets"), {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return json.data;
}

export async function getBasket(ident: string): Promise<TebexBasket | null> {
  if (isDemoMode()) return mockGetBasket(ident);

  try {
    const json = await tebexFetch<{ data: TebexBasket }>(
      accountUrl(`/baskets/${encodeURIComponent(ident)}`),
    );
    return json.data;
  } catch {
    return null;
  }
}

export async function addPackageToBasket(input: {
  basketIdent: string;
  packageId: string;
  quantity?: number;
}): Promise<TebexBasket> {
  if (isDemoMode()) {
    return mockAddPackage(
      input.basketIdent,
      input.packageId,
      input.quantity ?? 1,
    );
  }

  const json = await tebexFetch<{ data: TebexBasket }>(
    `${TEBEX_API}/baskets/${encodeURIComponent(input.basketIdent)}/packages`,
    {
      method: "POST",
      body: JSON.stringify({
        package_id: input.packageId,
        quantity: input.quantity ?? 1,
      }),
    },
  );

  return json.data;
}

export async function removePackageFromBasket(input: {
  basketIdent: string;
  packageId: string;
}): Promise<TebexBasket> {
  if (isDemoMode()) {
    return mockRemovePackage(input.basketIdent, input.packageId);
  }

  const json = await tebexFetch<{ data: TebexBasket }>(
    `${TEBEX_API}/baskets/${encodeURIComponent(input.basketIdent)}/packages/remove`,
    {
      method: "POST",
      body: JSON.stringify({
        package_id: input.packageId,
      }),
    },
  );

  return json.data;
}

export async function getBasketAuthOptions(
  basketIdent: string,
  returnUrl: string,
): Promise<BasketAuthOption[]> {
  if (isDemoMode()) return mockAuthOptions(returnUrl);

  return tebexFetch<BasketAuthOption[]>(
    accountUrl(
      `/baskets/${encodeURIComponent(basketIdent)}/auth?returnUrl=${encodeURIComponent(returnUrl)}`,
    ),
  );
}
