"use client";

import { useEffect, useState } from "react";

export function NgrokWarning() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const host = window.location.hostname;
    setShow(host.includes("ngrok") || host.includes("loca.lt"));
  }, []);

  if (!show) return null;

  return (
    <div
      style={{
        background: "#8a5a10",
        color: "#fff7e8",
        padding: "0.85rem 1rem",
        textAlign: "center",
        fontWeight: 700,
        fontSize: "0.95rem",
      }}
    >
      Estás en NGROK. El carrito/login FiveM se rompe aquí.
      Usa solo{" "}
      <a href="http://localhost:3000" style={{ color: "#fff", textDecoration: "underline" }}>
        http://localhost:3000
      </a>{" "}
      para comprar. Ngrok es solo para webhooks.
    </div>
  );
}
