import {
  ArrowDownToLine,
  Check,
  ChevronRight,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ScanLine,
  Share2,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { contact } from "@shared/contact"

function StringMark() {
  return (
    <svg
      className="string-mark"
      viewBox="0 0 252 150"
      preserveAspectRatio="xMaxYMid meet"
      role="img"
      aria-label="Unwhelm unraveling string mark"
    >
      <defs>
        <linearGradient id="string-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c4b5fd" />
          <stop offset="0.58" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#9fb8a0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#string-gradient)" strokeLinecap="round" strokeWidth="3.2">
        <path d="M66 32c-31-15-52 12-39 37 13 24 49 21 60-3 11-26-13-53-39-45-28 9-33 48-8 64 23 15 57 0 58-27 1-24-24-42-46-30-22 12-22 46-1 57 27 15 60-8 53-37-6-27-42-35-59-14-18 23 1 57 30 55 24-1 42-27 30-49-13-24-48-24-61-1-14 25 9 56 37 52" />
        <path d="M77 89c34 18 45-13 71-10 24 3 29 23 54 20 20-2 27-15 46-16" />
      </g>
      <circle cx="248" cy="83" r="3.4" fill="#9fb8a0" />
    </svg>
  )
}

function App() {
  const [shared, setShared] = useState(false)

  const vcardFields = {
    name: contact.name,
    firstName: contact.firstName,
    lastName: contact.lastName,
    title: contact.title,
    organization: contact.organization,
    tagline: contact.tagline,
    serviceHeadline: contact.serviceHeadline,
    serviceDescription: contact.serviceDescription,
    socialProof: contact.socialProof,
    email: contact.email,
    phone: contact.phoneHref,
    website: contact.website,
    location: contact.location,
  }

  async function shareCard() {
    const shareData = {
      title: `${contact.name} · ${contact.organization}`,
      text: `Connect with ${contact.name} at ${contact.organization}.`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShared(true)
        window.setTimeout(() => setShared(false), 1800)
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") {
        console.error("Unable to share card", error)
      }
    }
  }

  const details = [
    {
      label: contact.email,
      href: `mailto:${contact.email}`,
      icon: Mail,
    },
    {
      label: contact.websiteDisplay,
      href: contact.website,
      icon: Globe2,
    },
    {
      label: contact.phoneDisplay,
      supporting: contact.phoneLabel,
      href: `tel:${contact.phoneHref}`,
      icon: Phone,
    },
    {
      label: contact.location,
      href: "https://maps.google.com/?q=Reno%20Tahoe",
      icon: MapPin,
    },
  ]

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />

      <article className="card-page">
        <header className="topbar">
          <a className="wordmark" href={contact.website} aria-label="Visit Unwhelm">
            UNWHELM
          </a>
          <Button variant="outline" size="icon" onClick={shareCard} aria-label="Share this card">
            {shared ? <Check className="size-5" /> : <Share2 className="size-5" />}
          </Button>
        </header>

        <section className="hero" aria-labelledby="card-name">
          <div className="brand-motif" aria-hidden="true">
            <p className="principles">
              <span>Clarity</span>
              <span>Calm</span>
              <span>Capacity</span>
            </p>
            <StringMark />
          </div>

          <div className="identity">
            <div className="headshot-frame">
              <img src="/edmund-landgraf-headshot.png" alt="Edmund Landgraf" />
            </div>
            <div className="identity-copy">
              <h1 id="card-name">Edmund Landgraf</h1>
              <p className="role">{contact.title} · Unwhelm</p>
              <p className="service-headline">{contact.serviceHeadline}</p>
            </div>
          </div>
        </section>

        <form className="vcard-form" action="/api/contact.vcf" method="get">
          {Object.entries(vcardFields).map(([name, value]) => (
            <input type="hidden" name={name} value={value} key={name} />
          ))}
          <Button type="submit" size="lg" className="save-button">
            <ArrowDownToLine className="size-5" />
            Save Contact
          </Button>
        </form>

        <section className="details" aria-label="Contact details">
          {details.map(({ label, supporting, href, icon: Icon }) => (
            <a className="detail-row" href={href} key={label} target={label === contact.websiteDisplay ? "_blank" : undefined} rel="noreferrer">
              <span className="detail-icon">
                <Icon className="size-4" />
              </span>
              <span className="detail-copy">
                <span>{label}</span>
                {supporting && <small>{supporting}</small>}
              </span>
              <ChevronRight className="size-4 text-violet-300/70" />
            </a>
          ))}
        </section>

        <section className="qr-panel" aria-label="QR code">
          <div className="qr-frame">
            <img src="/api/qr" alt="QR code for Edmund Landgraf's digital business card" />
          </div>
          <div className="qr-copy">
            <ScanLine className="size-5 text-violet-300" aria-hidden="true" />
            <div>
              <p>Scan to connect</p>
              <span>Share this card instantly</span>
            </div>
          </div>
        </section>

        <footer>{contact.socialProof}</footer>
      </article>
    </main>
  )
}

export default App
