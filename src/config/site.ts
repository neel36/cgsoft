export const BRAND_COLORS = {
  primaryBlue: "#2563EB",
  secondaryPurple: "#6D28D9",
  darkBackground: "#0B1020",
  lightBackground: "#F8FAFC",
  accentCyan: "#22D3EE",
  darkText: "#111827",
  lightText: "#F8FAFC",
} as const;

export const SITE_CONFIG = {
  businessName: "CGSOFT SOLUTIONS",
  businessType: "Digital Solutions & Technology Company",
  tagline: "SMART DIGITAL. SMARTER BUSINESS.",
  positioning: "AI Automation & Digital Growth Agency.",
  url: "https://www.cgsoft.in",
  email: "contact@cgsoft.in",
  phone: "+91 9993030065",
  address: {
    line1: "Barbhatha Mohalla Main Road, Devri",
    line2: "District Janjgir-Champa",
    state: "Chhattisgarh",
    postalCode: "495687",
    country: "India",
  },
} as const;

export const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services",
  "/portfolio",
  "/blog",
  "/contact",
  "/faq",
  "/privacy-policy",
  "/terms-and-conditions",
  "/disclaimer",
  "/refund-policy",
] as const;

export const ADMIN_ROUTES = [
  "/admin/login",
  "/admin",
  "/admin/pages",
  "/admin/homepage",
  "/admin/services",
  "/admin/categories",
  "/admin/portfolio",
  "/admin/testimonials",
  "/admin/blog",
  "/admin/faqs",
  "/admin/enquiries",
  "/admin/leads",
  "/admin/media",
  "/admin/menus",
  "/admin/seo",
  "/admin/settings",
  "/admin/users",
  "/admin/activity-logs",
] as const;
