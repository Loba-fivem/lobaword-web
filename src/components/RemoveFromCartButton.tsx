"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Props = {
  packageId: string;
};

export function RemoveFromCartButton({ packageId }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn-ghost"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await fetch("/api/basket/remove", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ packageId }),
          });
          router.refresh();
        });
      }}
    >
      {pending ? "Quitando…" : "Quitar"}
    </button>
  );
}
