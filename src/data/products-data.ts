/**
 * Clickpoint's own products, shown in the homepage "Our Products" showcase.
 *
 * Each product is presented in its own brand colours (ecosystem-panel style) while the
 * surrounding section stays in the Clickpoint palette. Add more entries and the showcase turns
 * into a pinned, scroll-driven carousel with a [n / total] counter automatically.
 */
export interface ClickpointProduct {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  url: string;
  displayUrl: string;
  logoUrl: string;
  screenshotUrl: string;
  /** Product brand colours used for its panel (not the Clickpoint palette) */
  brand: {
    primary: string;
    surface: string;
    onPrimary: string;
  };
  highlights: string[];
  stack: string[];
  status: "Live" | "Beta" | "Coming soon";
}

export const CLICKPOINT_PRODUCTS: ClickpointProduct[] = [
  {
    id: "rudranntra",
    name: "Rudranntra",
    category: "E-commerce · Spiritual retail",
    tagline: "Authentic Nepali Rudraksha, delivered worldwide.",
    description:
      "A global storefront for 100% natural, lab-certified Rudraksha beads from Nepal — consecrated at Pashupatinath Temple, X-ray verified, and shipped to devotees around the world.",
    url: "https://rudranntra.com/",
    displayUrl: "rudranntra.com",
    logoUrl: "/images/products/rudranntra-logo.png",
    screenshotUrl: "/images/products/rudranntra-home.webp",
    brand: {
      primary: "#9B1B1F",
      surface: "#F7F1EA",
      onPrimary: "#FFFFFF",
    },
    highlights: [
      "Multi-currency storefront with worldwide shipping",
      "Lab & X-ray certification on every bead",
      "1:1 Vedic consultation booking",
      "Custom mala builder and WhatsApp enquiries",
    ],
    stack: ["Next.js", "Headless CMS", "Cloudinary", "Consent-first analytics"],
    status: "Live",
  },
];
