import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    added?: string;
    error?: string;
  }>;
};

export const metadata = {
  title: "Carrito",
};

export const instant = false;

export default async function CartPage({ searchParams }: Props) {
  const { added, error } = await searchParams;
  const params = new URLSearchParams({ openCart: "1" });
  if (added) params.set("added", added);
  if (error) params.set("error", error);
  redirect(`/scripts?${params.toString()}`);
}
