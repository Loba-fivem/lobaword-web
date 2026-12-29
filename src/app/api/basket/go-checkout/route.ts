import { NextResponse } from "next/server";
import {
  getCheckoutLink,
  getLoginUrl,
  getSiteOrigin,
  isBasketAuthed,
  refreshBasket,
} from "@/lib/basket";
import { isDemoMode } from "@/lib/tebex/client";

export async function GET() {
  const origin = await getSiteOrigin();

  try {
    if (isDemoMode()) {
      return NextResponse.redirect(`${origin}/success?demo=1`);
    }

    const basket = await refreshBasket();

    if (!basket.packages.length) {
      return NextResponse.redirect(`${origin}/cart?error=empty`);
    }

    if (!isBasketAuthed(basket)) {
      const returnUrl = `${origin}/api/basket/go-checkout`;
      const { authUrl } = await getLoginUrl(returnUrl);
      return NextResponse.redirect(authUrl);
    }

    const checkout = getCheckoutLink(basket);
    if (!checkout) {
      return NextResponse.redirect(
        `${origin}/cart?error=${encodeURIComponent(
          "Sin URL de checkout. Revisa el package en Tebex.",
        )}`,
      );
    }

    return NextResponse.redirect(checkout);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al iniciar el pago";
    return NextResponse.redirect(
      `${origin}/cart?error=${encodeURIComponent(message)}`,
    );
  }
}
