import { NextResponse } from "next/server";
import { ensureBasket, getCurrentBasket } from "@/lib/basket";

export async function GET() {
  try {
    const basket = await getCurrentBasket();
    return NextResponse.json({ basket, demo: !process.env.TEBEX_PUBLIC_TOKEN });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al cargar el carrito" },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    const basket = await ensureBasket();
    return NextResponse.json({ basket });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al crear el carrito" },
      { status: 500 },
    );
  }
}
