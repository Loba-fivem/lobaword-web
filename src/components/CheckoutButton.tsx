"use client";

type Props = {
  authorized?: boolean;
};

export function CheckoutButton({ authorized = false }: Props) {
  const href = authorized
    ? "/api/basket/go-checkout"
    : "/api/basket/go-checkout";

  return (
    <div className="action-stack">
      <a className="btn btn-primary btn-wide" href={href}>
        Pagar con Tebex
      </a>
      <p className="page-lead" style={{ margin: 0 }}>
        Te llevaremos al pago seguro de Tebex.
      </p>
    </div>
  );
}
