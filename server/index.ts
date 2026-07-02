import path from "node:path"

import express from "express"
import QRCode from "qrcode"

import { contact } from "../shared/contact.js"

const app = express()
const port = Number(process.env.PORT || 3000)
const rootDir = process.cwd()
const clientDir = path.join(rootDir, "dist", "client")

app.disable("x-powered-by")
app.set("trust proxy", true)

app.get("/health", (_request, response) => {
  response.json({ status: "ok" })
})

app.get("/api/contact.vcf", (_request, response) => {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${contact.lastName};${contact.firstName};;;`,
    `FN:${contact.name}`,
    `ORG:${contact.organization}`,
    `TITLE:${contact.title}`,
    `TEL;TYPE=WORK,VOICE,FAX:${contact.phoneHref}`,
    `EMAIL;TYPE=WORK,INTERNET:${contact.email}`,
    `URL;TYPE=WORK:${contact.website}`,
    `ADR;TYPE=WORK:;;;${contact.location};;;;`,
    `NOTE:${contact.tagline}`,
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
