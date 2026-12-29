import { NextResponse } from "next/server";
import { addToCart } from "@/lib/basket";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      packageId?: string;
      quantity?: number;
      returnTo?: string;
    };

    if (!body.packageId) {
      return NextResponse.json(
        { error: "packageId es obligatorio" },
        { status: 400 },
      );
    }

    const result = await addToCart(
      body.packageId,
      body.quantity ?? 1,
      body.returnTo,
    );

    if (result.needsAuth) {
      return NextResponse.json({
        needsAuth: true,
        authUrl: result.authUrl,
        basket: result.basket,
      });
    }

    return NextResponse.json({
      needsAuth: false,
      basket: result.basket,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "No se pudo añadir el pack",
      },
      { status: 500 },
    );
  }
}
