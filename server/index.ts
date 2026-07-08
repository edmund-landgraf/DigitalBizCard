import path from "node:path"

import express from "express"
import QRCode from "qrcode"

import { contact } from "../shared/contact.js"

const app = express()
const port = Number(process.env.PORT || 5199)
const rootDir = process.cwd()
const clientDir = path.join(rootDir, "dist", "client")

app.disable("x-powered-by")
app.set("trust proxy", true)

app.get("/health", (_request, response) => {
  response.json({ status: "ok" })
})

function readVCardField(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback

  const normalized = value.replace(/[\r\n]+/g, " ").trim().slice(0, 500)
  return normalized || fallback
}

function escapeVCard(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
}

app.get("/api/contact.vcf", (request, response) => {
  const card = {
    name: readVCardField(request.query.name, contact.name),
    firstName: readVCardField(request.query.firstName, contact.firstName),
    lastName: readVCardField(request.query.lastName, contact.lastName),
    title: readVCardField(request.query.title, contact.title),
    organization: readVCardField(request.query.organization, contact.organization),
    tagline: readVCardField(request.query.tagline, contact.tagline),
    serviceHeadline: readVCardField(request.query.serviceHeadline, contact.serviceHeadline),
    serviceDescription: readVCardField(request.query.serviceDescription, contact.serviceDescription),
    socialProof: readVCardField(request.query.socialProof, contact.socialProof),
    phone: readVCardField(request.query.phone, contact.phoneHref),
    email: readVCardField(request.query.email, contact.email),
    website: readVCardField(request.query.website, contact.website),
    location: readVCardField(request.query.location, contact.location),
  }
  const note = [
    card.tagline,
    card.serviceHeadline,
    card.serviceDescription,
    card.socialProof,
  ].join("\n")
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(card.lastName)};${escapeVCard(card.firstName)};;;`,
    `FN:${escapeVCard(card.name)}`,
    `ORG:${escapeVCard(card.organization)}`,
    `TITLE:${escapeVCard(card.title)}`,
    `TEL;TYPE=WORK,VOICE,FAX:${escapeVCard(card.phone)}`,
    `EMAIL;TYPE=WORK,INTERNET:${escapeVCard(card.email)}`,
    `URL;TYPE=WORK:${escapeVCard(card.website)}`,
    `ADR;TYPE=WORK:;;;${escapeVCard(card.location)};;;;`,
    `NOTE:${escapeVCard(note)}`,
    `X-UNWHELM-SERVICE:${escapeVCard(card.serviceHeadline)}`,
    `X-UNWHELM-AUDIENCE:${escapeVCard(card.serviceDescription)}`,
    `X-UNWHELM-PROOF:${escapeVCard(card.socialProof)}`,
    "END:VCARD",
    "",
  ].join("\r\n")

  response
    .status(200)
    .set({
      "Cache-Control": "no-store",
      "Content-Disposition": 'attachment; filename="edmund-landgraf.vcf"',
      "Content-Type": "text/vcard; charset=utf-8",
    })
    .send(vcard)
})

app.get("/api/qr", async (request, response, next) => {
  try {
    const configuredUrl = process.env.CARD_URL?.trim()
    const requestUrl = `${request.protocol}://${request.get("host")}`
    const cardUrl = configuredUrl || requestUrl
    const image = await QRCode.toBuffer(cardUrl, {
      type: "png",
      width: 360,
      margin: 1,
      color: {
        dark: "#171020",
        light: "#FAF7FF",
      },
      errorCorrectionLevel: "M",
    })

    response
      .status(200)
      .set({
        "Cache-Control": "public, max-age=3600",
        "Content-Type": "image/png",
      })
      .send(image)
  } catch (error) {
    next(error)
  }
})

app.use(express.static(clientDir, { index: false, maxAge: "1h" }))

app.use((_request, response) => {
  response.sendFile(path.join(clientDir, "index.html"))
})

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(error)
    response.status(500).json({ error: "Unexpected server error" })
  },
)

app.listen(port, () => {
  console.log(`Unwhelm digital card listening on http://localhost:${port}`)
})
