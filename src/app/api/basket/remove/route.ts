import { NextResponse } from "next/server";
import { removeFromCart } from "@/lib/basket";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { packageId?: string };

    if (!body.packageId) {
      return NextResponse.json({ error: "packageId es obligatorio" }, { status: 400 });
    }

    const basket = await removeFromCart(body.packageId);
    return NextResponse.json({ basket });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "No se pudo quitar el pack",
      },
      { status: 500 },
    );
  }
}
