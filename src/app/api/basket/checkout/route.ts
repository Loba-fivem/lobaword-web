import { NextResponse } from "next/server";
import { beginCheckout, getCheckoutUrl } from "@/lib/basket";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const skipAuth = url.searchParams.get("authorized") === "1";

    if (skipAuth) {
      const checkoutUrl = await getCheckoutUrl();
      return NextResponse.json({ url: checkoutUrl, mode: "checkout" });
    }

    const result = await beginCheckout();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "No se pudo iniciar el pago",
      },
      { status: 500 },
    );
  }
}
