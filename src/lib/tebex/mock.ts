import { artForIndex, brand } from "@/lib/brand";
import type {
  BasketAuthOption,
  TebexBasket,
  TebexCategory,
  TebexPackage,
  TebexWebstore,
} from "./types";

const currency = "EUR";

export const mockWebstore: TebexWebstore = {
  id: 1,
  name: brand.name,
  description: "Scripts premium FiveM · ESX · QBCore · Qbox",
  webstore_url: "https://lobaword.tebex.io",
  currency,
  lang: "es",
  logo: brand.assets.logo,
  platform_type: "Universal",
  disabled: false,
  supports_usernames: false,
  supports_gifting: true,
};

const rawPackages: Omit<TebexPackage, "image">[] = [
  {
    id: 101,
    ident: "pkg_1_101",
    name: "Admin Panel Ultimate",
    description:
      "<p>Panel de administración completo con spectate, bans, logs en vivo y permisos granulares para staff.</p>",
    type: "single",
    category: { id: 1, name: "Scripts" },
    base_price: 29.99,
    sales_tax: 0,
    total_price: 29.99,
    currency,
    discount: 0,
    disable_quantity: true,
    disable_gifting: false,
    order: 1,
    slug: "admin-panel-ultimate",
  },
  {
    id: 102,
    ident: "pkg_1_102",
    name: "HUD Cinematic Pro",
    description:
      "<p>HUD limpio y configurable: vida, chaleco, stress, voz y vehículo. Listo para ESX / QBCore / Qbox.</p>",
    type: "single",
    category: { id: 1, name: "Scripts" },
    base_price: 19.99,
    sales_tax: 0,
    total_price: 19.99,
    currency,
    discount: 15,
    disable_quantity: true,
    disable_gifting: false,
    order: 2,
    slug: "hud-cinematic-pro",
  },
  {
    id: 103,
    ident: "pkg_2_103",
    name: "Job Empire Pack",
    description:
      "<p>Pack de trabajos premium: policía, EMS, mecánico, trucker y más. UI moderna y configs abiertas.</p>",
    type: "single",
    category: { id: 3, name: "Packs" },
    base_price: 69.99,
    sales_tax: 0,
    total_price: 69.99,
    currency,
    discount: 20,
    disable_quantity: true,
    disable_gifting: false,
    order: 1,
    slug: "job-empire-pack",
  },
  {
    id: 104,
    ident: "pkg_3_104",
    name: "Gang Wars System",
    description:
      "<p>Territorios, turf wars, stash compartido y ranking de bandas. Ideal para servidores ilegales.</p>",
    type: "single",
    category: { id: 4, name: "Illegal" },
    base_price: 39.99,
    sales_tax: 0,
    total_price: 39.99,
    currency,
    discount: 0,
    disable_quantity: true,
    disable_gifting: false,
    order: 1,
    slug: "gang-wars-system",
  },
  {
    id: 105,
    ident: "pkg_1_105",
    name: "Garage & Impound",
    description:
      "<p>Garajes ilimitados, impound, transferencias y preview 3D. Compatible con la mayoría de frameworks.</p>",
    type: "single",
    category: { id: 1, name: "Scripts" },
    base_price: 24.99,
    sales_tax: 0,
    total_price: 24.99,
    currency,
    discount: 10,
    disable_quantity: true,
    disable_gifting: false,
    order: 3,
    slug: "garage-impound",
  },
  {
    id: 106,
    ident: "pkg_2_106",
    name: "City Starter Bundle",
    description:
      "<p>Todo lo esencial para lanzar tu ciudad: HUD, admin, multichar, notify y economy core en un solo pack.</p>",
    type: "single",
    category: { id: 3, name: "Packs" },
    base_price: 99.99,
    sales_tax: 0,
    total_price: 99.99,
    currency,
    discount: 25,
    disable_quantity: true,
    disable_gifting: false,
    order: 2,
    slug: "city-starter-bundle",
  },
  {
    id: 107,
    ident: "pkg_5_107",
    name: "Multicharacter+",
    description:
      "<p>Selección de personajes cinematográfica, slots VIP y cinemáticas de spawn personalizables.</p>",
    type: "single",
    category: { id: 5, name: "Characters" },
    base_price: 22.99,
    sales_tax: 0,
    total_price: 22.99,
    currency,
    discount: 0,
    disable_quantity: true,
    disable_gifting: false,
    order: 1,
    slug: "multicharacter-plus",
  },
  {
    id: 108,
    ident: "pkg_6_108",
    name: "AntiCheat Guard",
    description:
      "<p>Detección de exploits, webhook Discord y panel de revisión. Mantén tu ciudad limpia.</p>",
    type: "single",
    category: { id: 6, name: "Tools" },
    base_price: 44.99,
    sales_tax: 0,
    total_price: 44.99,
    currency,
    discount: 0,
    disable_quantity: true,
    disable_gifting: false,
    order: 1,
    slug: "anticheat-guard",
  },
];

export const mockPackages: TebexPackage[] = rawPackages.map((pkg, i) => ({
  ...pkg,
  image: artForIndex(i),
}));

export const mockCategories: TebexCategory[] = [
  {
    id: 1,
    name: "Scripts",
    slug: "scripts",
    description: "Sistemas premium para tu servidor.",
    packages: mockPackages.filter((p) => p.category.id === 1),
    order: 1,
    display_type: "grid",
    image_url: brand.assets.banner,
    dynamic: false,
  },
  {
    id: 3,
    name: "Packs",
    slug: "packs",
    description: "Bundles con descuento salvaje.",
    packages: mockPackages.filter((p) => p.category.id === 3),
    order: 2,
    display_type: "grid",
    image_url: brand.assets.bannerGif,
    dynamic: false,
  },
  {
    id: 4,
    name: "Illegal",
    slug: "illegal",
    description: "Contenido ilegal / gangs.",
    packages: mockPackages.filter((p) => p.category.id === 4),
    order: 3,
    display_type: "grid",
    image_url: brand.assets.perfil,
    dynamic: false,
  },
  {
    id: 5,
    name: "Characters",
    slug: "characters",
    description: "Identidad y creación de PJ.",
    packages: mockPackages.filter((p) => p.category.id === 5),
    order: 4,
    display_type: "grid",
    image_url: brand.assets.logo,
    dynamic: false,
  },
  {
    id: 6,
    name: "Tools",
    slug: "tools",
    description: "Herramientas de staff y seguridad.",
    packages: mockPackages.filter((p) => p.category.id === 6),
    order: 5,
    display_type: "grid",
    image_url: brand.assets.motionGif,
    dynamic: false,
  },
];

const baskets = new Map<string, TebexBasket>();

function emptyBasket(ident: string): TebexBasket {
  return {
    id: ident,
    ident,
    complete: false,
    email: null,
    username: null,
    base_price: 0,
    sales_tax: 0,
    total_price: 0,
    currency,
    packages: [],
    links: {
      checkout: `https://checkout.tebex.io/checkout/${ident}`,
    },
  };
}

function recalc(basket: TebexBasket) {
  basket.base_price = basket.packages.reduce(
    (sum, item) => sum + item.in_basket.price * item.in_basket.quantity,
    0,
  );
  basket.total_price = basket.base_price;
  basket.sales_tax = 0;
}

export function mockCreateBasket(): TebexBasket {
  const ident = `demo-${crypto.randomUUID()}`;
  const basket = emptyBasket(ident);
  baskets.set(ident, basket);
  return basket;
}

export function mockGetBasket(ident: string): TebexBasket | null {
  return baskets.get(ident) ?? null;
}

export function mockAddPackage(
  ident: string,
  packageId: string,
  quantity = 1,
): TebexBasket {
  let basket = baskets.get(ident);
  if (!basket) {
    basket = emptyBasket(ident);
    baskets.set(ident, basket);
  }

  const pkg =
    mockPackages.find((p) => p.ident === packageId || String(p.id) === packageId) ??
    null;

  if (!pkg) {
    throw new Error("Package not found");
  }

  const existing = basket.packages.find((p) => String(p.id) === String(pkg.id));
  if (existing) {
    existing.in_basket.quantity += quantity;
  } else {
    basket.packages.push({
      id: pkg.id,
      name: pkg.name,
      description: pkg.description,
      image: pkg.image ?? "",
      slug: pkg.slug,
      type: "single",
      in_basket: {
        quantity,
        price: pkg.total_price,
      },
    });
  }

  recalc(basket);
  return basket;
}

export function mockRemovePackage(ident: string, packageId: string): TebexBasket {
  const basket = baskets.get(ident);
  if (!basket) throw new Error("Basket not found");

  basket.packages = basket.packages.filter(
    (p) => String(p.id) !== packageId && p.slug !== packageId,
  );
  recalc(basket);
  return basket;
}

export function mockAuthOptions(returnUrl: string): BasketAuthOption[] {
  return [
    {
      name: "Tebex",
      url: returnUrl,
    },
  ];
}
