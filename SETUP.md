# RescueBite MVP — Rawalpindi & Islamabad

This is a free-first starter project for a surplus-food marketplace. It includes a responsive website/PWA shell, sample food listings, Supabase connection points, customer authentication, listing submission UI and reservation workflow.

## What works immediately
- Responsive mobile-first website with sample listings.
- Search and Rawalpindi/Islamabad filtering.
- Deal detail modal and reservation UI.
- Merchant listing form UI.
- PWA manifest (installable from a supported mobile browser).

## What requires setup
Real accounts, persistent listings and reservations require a Supabase project. The current sample cards are demo data until connected.

### 1. Install
Install Node.js (LTS), unzip this project, open a terminal in the project folder, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### 2. Create a free Supabase project
1. Create a project at https://supabase.com/.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and anon/public key.
4. Create `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

5. Restart `npm run dev`.

Never put a Supabase service-role key in browser code.

### 3. Free website deployment
Build with `npm run build`. Deploy the generated `dist` folder to a free static host such as Cloudflare Pages or Netlify. A free provider subdomain can be used initially; a custom domain generally costs money.

## Important product and safety work before public launch
This starter is not yet production-ready. Before accepting real orders:
- Implement merchant verification and admin approval; do not allow any user to publish food listings.
- Implement role-based access controls and admin-only moderation.
- Add atomic stock reservation so two customers cannot reserve the last item simultaneously.
- Add merchant order management and collection confirmation.
- Add image uploads with safe storage policies.
- Add clear pickup windows, allergen disclosure, storage/temperature requirements, food-preparation time and expiry rules.
- Define refunds, cancellations, customer support and merchant settlement.
- Confirm Punjab Food Authority requirements and local business obligations.
- Test with a small closed pilot before public release.

## Android / Play Store path
The website is a PWA shell and can be installed from a supported Android browser using “Add to Home screen”. This is the zero-cost starting route. A Play Store release requires a Google Play developer account and its registration fee. A later Android package can be built by wrapping the web app with Capacitor, after production hardening.

## Geographic scope
The interface and database constrain listings to Rawalpindi or Islamabad. For a real launch, validate each merchant's address and service area rather than relying only on a city dropdown.
