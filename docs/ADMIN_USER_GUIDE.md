# CGSOFT SOLUTIONS — Admin User Guide

Welcome to the **CGSOFT SOLUTIONS** Content Management System (CMS) and Lead CRM.
Access the admin panel at `/admin` (production: `https://www.cgsoft.in/admin`).

---

## 1. How to Log In, Reset Password, and Sign Out

1. **Sign In:** Open `/admin/login` and enter your authorized administrator email and password. Public user registration is disabled for security.
2. **Forgot / Reset Password:** Click **Forgot Password** on `/admin/login` (or visit `/admin/forgot-password`), enter your account email, and open the recovery link sent by Supabase Auth. You will be redirected securely to `/admin/reset-password` to set a new password.
3. **Sign Out:** Click your profile menu in the top-right bar or **Sign Out** at the bottom of the left sidebar.

---

## 2. How to Edit the Homepage

1. Navigate to **Homepage Management** (`/admin/homepage`).
2. Update **Hero Section** fields in both English (`en`) and Hindi (`hi`): badge, headline, subheadline, primary/secondary CTA button labels and destinations, and hero image URL (selected via Media Picker).
3. Update **About Summary**, **Why Choose Us** items, **Our Working Process** steps, **Bottom CTA**, and **Footer Description**.
4. Toggle visibility switches (`Show Hero Section`, `Show Services Section`, `Show Testimonials Section`, etc.) and adjust **Homepage Section Display Order** using Up/Down controls.
5. Click **Save Homepage Settings**; changes appear immediately on `/`.

---

## 3. How to Manage Services & Categories

1. **Service Categories** (`/admin/categories`): Manage the 7 service categories (**AI Automation Services**, **Digital Marketing Services**, **Website Designing & Development**, **Android App Development**, **Graphic Designing & Branding**, **Business Digital Solutions**, **Online Computer Works**), bilingual descriptions, icons, primary-focus status, and display order.
2. **Services** (`/admin/services`):
   - Click **Add Service** or select **Edit** on any service.
   - Manage bilingual **Title**, **Tagline**, **Short Description**, **Full Description**, **Sub-services**, **Key Features**, **Business Benefits**, and **Deliverables**.
   - **Pricing Mode:** Select `Contact for Pricing` (default when price is empty), `Fixed Price`, `Starting From`, or `Custom Quotation`.
   - Use **Up/Down** arrows for ordering, **Featured** toggles, and **Publish / Draft** switches.

---

## 4. How to Add Portfolio Projects

1. Open **Portfolio** (`/admin/portfolio`).
2. Click **Add Project** and enter:
   - Project Name (`en` & `hi`), unique URL `slug`, and Category (`Website Development`, `Android App Development`, `Digital Marketing`, `AI Automation`, `Graphic Design`, `Other Projects`).
   - Short Summary and Full Case-Study Description.
   - **Featured Image** and optional **Multiple Gallery Image URLs**.
   - **Technologies Used**, optional **Live Project URL**, and **Completion Date**.
3. Keep genuine verified projects only. Leave **Published** unchecked to save as a draft, or enable **Published** to display on `/portfolio` and `/portfolio/[slug]`.

---

## 5. How to Publish Blog Posts

1. Open **Blog** (`/admin/blog`).
2. Click **New Blog Post** and complete Title (`en`/`hi`), URL Slug, Category, Tags (comma-separated), Author Name, Estimated Reading Time, Cover Image, Excerpt, and Full Article Body (supports safe headings `##`, `###`, bullet/numbered lists, and paragraphs).
3. Fill optional **SEO Title**, **Meta Description**, and **Keywords**.
4. Toggle **Published** and verify/adjust **Publish Date**, then save. Published posts appear automatically on `/blog`, `/blog/[slug]`, and `/sitemap.xml`.

---

## 6. How to Manage Enquiries & Leads CRM

1. **Enquiries** (`/admin/enquiries`):
   - View incoming website submissions from Contact, Get a Quote, Service pages, and Portfolio enquiries.
   - Filter by status (`New`, `Pending`, `Confirmed`, `In Progress`, `Completed`, `Cancelled`), search by customer name/phone/email, or filter by date range.
   - Update **Lead Status** across all 9 canonical stages (`New`, `Contacted`, `Interested`, `Quotation Sent`, `Negotiation`, `Confirmed`, `In Progress`, `Completed`, `Cancelled`).
   - Click **View / Notes** to add or edit private **Internal Notes**, schedule **Follow-up Date/Time**, or click **Call** / **WhatsApp** shortcuts.
   - Click **Export CSV** to download filtered enquiries safely.
2. **Leads CRM** (`/admin/leads`): Manage converted sales leads and structured activity timelines.

---

## 7. How to Upload Images & Media Assets

1. Open **Media Library** (`/admin/media`).
2. Drag and drop or browse to upload **JPEG, PNG, WebP, AVIF, SVG** images or **PDF** documents (up to 10 MB; raster images are automatically optimized client-side before upload and validated server-side).
3. Provide **Alt Text** in English and Hindi for accessibility and SEO.
4. Use **Copy URL**, **Preview**, **Rename**, or **Delete**. Note: Assets actively referenced by published services, portfolio items, blog posts, settings, or pages trigger a safety warning before deletion.

---

## 8. How to Change SEO & Navigation Menus

1. **SEO Management** (`/admin/seo`): Edit bilingual Meta Title, Meta Description, Keywords, Focus Keyword, Open Graph Title/Description, OG Image URL, Canonical URL, and `No Index` toggle for every core route (`/`, `/about`, `/services`, `/portfolio`, `/blog`, `/contact`, `/faq`, legal pages).
2. **Pages** (`/admin/pages`): Edit `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/refund-policy`, or create custom CMS landing pages.
3. **Navigation Menus** (`/admin/menus`): Add, reorder, or nest header dropdown links (`parent_id`) and footer menu links across English and Hindi.

---

## 9. How to Update Contact Information, Business Hours & Website Settings

Open **Website Settings** (`/admin/settings`):

1. **General & Contact Information:** Edit Website Name, Tagline (`en`/`hi`), Logo URL, Favicon URL, Contact Phone, WhatsApp Number (`+91 9993030065`), Email (`contact@cgsoft.in`), Office Address (`en`/`hi`), Google Maps Embed & Directions URLs, Website URL (`https://www.cgsoft.in`), and Copyright text.
2. **Business Hours & Holiday Notice:** Configure Working Days (`en`/`hi`), Opening Time, Closing Time, Weekly Off (`Sunday`), and an optional Holiday / Closed Notice displayed on `/contact`.
3. **Brand Colors & Theme Defaults:** Customize Primary (`#2563EB`), Secondary (`#6D28D9`), and Accent (`#22D3EE`) brand colors plus Default Theme (`system`, `light`, `dark`).
4. **Social Media & WhatsApp:** Add verified social URLs (empty URLs are hidden automatically) and configure the default WhatsApp welcome message.
5. **Analytics & Cookie Notice:** Enter your Google Analytics 4 Measurement ID (`G-...`), Google Search Console verification token, Google Business Profile link, and Cookie Consent banner message (`Accept All`, `Reject Non-Essential`, `Preferences`). GA4 loads strictly after visitor consent.
6. **Email / SMTP Integration:** Enter SMTP Host, Port, Username, Password (encrypted with AES-256-GCM at rest), Sender Email/Name, and Notification Inbox, then click **Send Test Email** to verify delivery.

---

## 10. How to Manage Hindi (`hi`) and English (`en`) Content

- Almost every CMS editor provides paired **English (`_en`)** and **Hindi (`_hi`)** inputs side-by-side.
- Visitors can toggle between English (`?lang=en`) and Hindi (`?lang=hi`) using the top navbar switcher.
- If a Hindi translation for a specific field is not yet entered, the website automatically falls back to the English content cleanly so visitors never see broken blank labels.

---

## 11. Users & Activity Logs

- **Admin Users** (`/admin/users`): Owners and Super Admins can view staff profiles, update roles (`owner`, `super_admin`, `admin`, `editor`), and activate/deactivate accounts.
- **Activity Logs** (`/admin/activity-logs`): Review timestamped audit records for sign-ins, content updates, media changes, enquiry submissions, WhatsApp CTA clicks, and CSV exports.
