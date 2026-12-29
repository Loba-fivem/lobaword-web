import { NextResponse } from "next/server";
import { resumePendingAdd } from "@/lib/basket";

export async function GET() {
  const result = await resumePendingAdd();
  return NextResponse.redirect(result.redirectTo);
}
