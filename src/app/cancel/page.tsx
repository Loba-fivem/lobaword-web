import { CartDrawerOpenButton } from "@/components/CartDrawer";

export const metadata = {
  title: "Pago cancelado",
};

export default function CancelPage() {
  return (
    <section className="section">
      <div className="shell" style={{ maxWidth: 640 }}>
        <div className="notice">
          <h1 className="page-title">Pago cancelado</h1>
          <p className="page-lead">
            No se ha cobrado nada. Puedes volver al carrito y reintentar cuando
            quieras.
          </p>
          <p style={{ marginTop: "1.25rem" }}>
            <CartDrawerOpenButton className="btn btn-dark">
              Volver al carrito
            </CartDrawerOpenButton>
          </p>
        </div>
      </div>
    </section>
  );
}
