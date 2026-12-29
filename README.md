# LobaWords — Tienda de scripts + Tebex

Webstore custom en Next.js donde **catálogo, packs, carrito y pagos** los gestiona [Tebex Headless API](https://docs.tebex.io/developers/headless-api/endpoints).

## Qué hace Tebex

- Packages y categorías (tus scripts / packs)
- Precios, descuentos e impuestos
- Basket (carrito)
- Autenticación del comprador (si tu tipo de tienda lo requiere)
- Checkout y gateways de pago
- Entrega según la configuración de tu panel Tebex

Esta web solo muestra el catálogo y redirige al flujo oficial de Tebex.

## Arranque rápido

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Sin `TEBEX_PUBLIC_TOKEN` la tienda corre en **modo demo** con packs de ejemplo.

## Conectar tu tienda Tebex

1. En [Tebex Creator Panel](https://creator.tebex.io/) crea/abre tu webstore.
2. Crea categorías y packages (scripts / packs).
3. Ve a **Integrations → Headless API** y copia el **public token**.
4. Copia `.env.example` a `.env.local` y rellena:

```env
TEBEX_PUBLIC_TOKEN=tu_token_publico
NEXT_PUBLIC_SITE_URL=https://tudominio.com
```

5. Reinicia `npm run dev`.

## Flujo de compra

1. El cliente navega `/scripts` (datos desde Tebex).
2. Al añadir un pack se crea un basket Headless (con IP del cliente).
3. En `/cart` se inicia checkout:
   - Si hace falta, Tebex autentica al usuario y vuelve a `/cart?authorized=1`
   - Después se abre `basket.links.checkout` (pago Tebex)
4. Tras pagar, Tebex redirige a `/success` (o `/cancel`).

## Estructura útil

- `src/lib/tebex/client.ts` — cliente Headless API
- `src/lib/basket.ts` — cookie del basket + helpers
- `src/app/api/basket/*` — endpoints del carrito
- `src/app/scripts` — catálogo y detalle

## Notas

- Tipo de tienda recomendado: **Universal** (scripts / descargas).
- Configura deliverables (archivo, Discord role, etc.) en el panel de Tebex.
- El token público es seguro en servidor; no subas secretos privados al repo.
