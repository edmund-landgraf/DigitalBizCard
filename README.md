# Unwhelm Digital Business Card

A standalone Node/Express digital business card for Edmund Landgraf, with a React, Tailwind CSS, and shadcn-style frontend.

## Local development

```powershell
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Express API: `http://localhost:3000`

## Production

```powershell
npm run build
npm start
```

The production server serves the frontend and the API from port `3000` by default.

Copy `.env.example` to `.env` or configure the environment through the host:

```text
PORT=3000
CARD_URL=https://card.unwhelm.net
```

`CARD_URL` is encoded into the QR code. Set it to the final public address.

## Integration into unwhelm.net

The standalone deployment can be exposed in either form:

- `https://card.unwhelm.net` via a DNS record and reverse proxy to this Node process.
- `https://unwhelm.net/card` via a path-based reverse proxy.

For a later source-level migration, move `src/` into the Unwhelm frontend and mount the two handlers from `server/index.ts` in the existing Express application:

- `GET /api/contact.vcf`
- `GET /api/qr`

Contact details are centralized in `shared/contact.ts` and consumed by both the frontend and the vCard endpoint.
