export type TebexPackage = {
  id: number;
  ident: string;
  name: string;
  description: string;
  image: string | null;
  type: string;
  category: { id: number; name: string };
  base_price: number;
  sales_tax: number;
  total_price: number;
  currency: string;
  discount: number;
  disable_quantity: boolean;
  disable_gifting: boolean;
  order: number;
  slug: string;
  media?: Array<{
    type: "video" | "image";
    name: string | null;
    url: string;
    featured: boolean;
    primary: boolean;
  }>;
};

export type TebexCategory = {
  id: number;
  name: string;
  slug: string | null;
  description: string;
  packages: TebexPackage[] | null;
  order: number;
  display_type: "list" | "grid";
  image_url: string | null;
  dynamic: boolean;
};

export type TebexBasketPackage = {
  id: number;
  name: string;
  description: string;
  image: string;
  slug: string;
  type: "single" | "subscription";
  in_basket: {
    quantity: number;
    price: number;
    gift_username_id?: string;
    gift_username?: string;
  };
};

export type TebexBasket = {
  id: string;
  ident: string;
  complete: boolean;
  email: string | null;
  username: string | null;
  base_price: number;
  sales_tax: number;
  total_price: number;
  currency: string;
  packages: TebexBasketPackage[];
  links:
    | {
        payment?: string;
        checkout?: string;
      }
    | unknown[];
};

export type TebexWebstore = {
  id: number;
  name: string;
  description: string;
  webstore_url: string;
  currency: string;
  lang: string;
  logo: string | null;
  platform_type: string;
  disabled: boolean;
  supports_usernames: boolean;
  supports_gifting: boolean;
};

export type BasketAuthOption = {
  name: string;
  url: string;
};
