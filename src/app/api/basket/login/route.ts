import { NextResponse } from "next/server";
import { getLoginUrl, getSiteOrigin, refreshBasket, isBasketAuthed } from "@/lib/basket";

export async function GET(request: Request) {
  const origin = await getSiteOrigin();
  const url = new URL(request.url);
  const next = url.searchParams.get("next") || "/cart";

  try {
    const basket = await refreshBasket();
    if (isBasketAuthed(basket)) {
      return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : `/${next}`}`);
    }

    const returnUrl = `${origin}${next.startsWith("/") ? next : `/${next}`}`;
    const { authUrl } = await getLoginUrl(returnUrl);
    return NextResponse.redirect(authUrl);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo iniciar login";
    return NextResponse.redirect(
      `${origin}/cart?error=${encodeURIComponent(message)}`,
    );
  }
}
