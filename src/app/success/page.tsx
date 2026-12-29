import Link from "next/link";
import { Suspense } from "react";

type Props = {
  searchParams: Promise<{ demo?: string }>;
};

export const metadata = {
  title: "Pago completado",
};

async function SuccessMessage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;

  return (
    <p className="page-lead">
      {demo
        ? "Checkout demo completado. Cuando conectes Tebex, el cliente volverá aquí tras pagar."
        : "Tu pago se ha procesado con Tebex. La entrega del script/pack la gestiona tu configuración de Tebex."}
    </p>
  );
}

export default function SuccessPage({ searchParams }: Props) {
  return (
    <section className="section">
      <div className="shell" style={{ maxWidth: 640 }}>
        <div className="notice">
          <h1 className="page-title">¡Gracias!</h1>
          <Suspense fallback={<p className="page-lead">Confirmando pago…</p>}>
            <SuccessMessage searchParams={searchParams} />
          </Suspense>
          <p style={{ marginTop: "1.25rem" }}>
            <Link href="/scripts" className="btn btn-dark">
              Seguir explorando
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
