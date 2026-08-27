# QuoteFlow — Software Quotation Management System

A full-stack quotation management application built for the Software Developer Intern technical assignment.

## Assignment coverage

Core flow required by the assignment:

**Login → Create Quotation → Add Products → Automatically Calculate Total → Save to Supabase → View Quotations → View Individual Quotation → Delete Quotation → Deploy on Vercel**

### Implemented

- Supabase email/password authentication
- Login/logout
- Optional account creation for test setup
- Protected quotation data using Supabase Row Level Security
- Create quotations
- Multiple product/service rows
- Add/remove product rows
- Automatic quantity × price calculation
- Per-item discount calculation
- Subtotal, GST and grand total
- Quotation list
- Search quotations
- View individual quotation
- Delete quotation
- Responsive UI
- Loading states
- User-friendly errors/toasts
- Print-friendly quotation
- README and `.env.example`

## Technology stack

- React + TypeScript
- Vite
- Supabase Database (PostgreSQL)
- Supabase Authentication
- Supabase Row Level Security
- Vercel
- Git + GitHub

## Project structure

```text
quotation-management-system/
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Loading.tsx
│   │   ├── Login.tsx
│   │   ├── QuotationForm.tsx
│   │   ├── QuotationList.tsx
│   │   ├── QuotationView.tsx
│   │   └── Toast.tsx
│   ├── lib/
│   │   ├── calculations.ts
│   │   ├── quotationService.ts
│   │   └── supabase.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   ├── types.ts
│   └── vite-env.d.ts
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

## 1. Prerequisites

Install:

- Node.js 20+ (recommended)
- npm
- Git
- A Supabase account
- A GitHub account
- A Vercel account

Check:

```bash
node -v
npm -v
git --version
```

## 2. Install dependencies

From the project root:

```bash
npm install
```

## 3. Create the Supabase project

1. Create a new Supabase project.
2. Open **SQL Editor**.
3. Copy all SQL from `supabase/schema.sql`.
4. Run it.
5. Open **Authentication → Providers → Email** and make sure Email authentication is enabled.

### Local environment variables

Copy:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Then edit `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Get these values from your Supabase project's **Connect/API** settings.

**Never put the Supabase service-role key in this frontend application.**

## 4. Create the test login

The assignment requires test login credentials in the final submission.

Fastest method:

1. Run the application.
2. Open the **Create account** tab.
3. Register the email/password you want to submit.
4. If your Supabase project requires email confirmation, confirm the email.
5. Log in with that account.

Alternatively, create the user from Supabase Dashboard → Authentication → Users.

Example submission credentials:

```text
Email: use-the-test-email-you-created@example.com
Password: use-the-test-password-you-created
```

Do not put real credentials in GitHub.

## 5. Run locally

```bash
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

## 6. Production build test

Before deploying:

```bash
npm run lint
npm run build
npm run preview
```

If `npm run build` succeeds, the production bundle has been generated in `dist/`.

## 7. Git and GitHub

Create an empty GitHub repository, for example:

```text
quotation-management-system
```

Then from the project folder:

```bash
git init
git add .
git commit -m "Initial quotation management system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/quotation-management-system.git
git push -u origin main
```

Before pushing, verify that `.env.local` is ignored:

```bash
git status
```

You should NOT see `.env.local`.

If you accidentally staged it:

```bash
git restore --staged .env.local
```

## 8. Deploy to Vercel

1. Sign in to Vercel.
2. Import the GitHub repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add these environment variables in Vercel:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

7. Deploy.

After deployment, open the Vercel URL and test:

1. Login
2. Create quotation
3. Add two products
4. Change quantity
5. Change unit price
6. Change discount
7. Confirm subtotal/GST/grand total
8. Save
9. View quotation
10. Delete quotation
11. Logout/login again

## 9. Important Supabase security design

Each quotation stores the authenticated user's `user_id`.

RLS policies ensure a signed-in user can only:

- read their own quotations
- insert quotations belonging to themselves
- delete their own quotations
- read/insert/delete items belonging to their quotations

The browser uses only the publishable/anon key. The service-role key is intentionally not used.

## 10. Calculation logic

For each product:

```text
Gross Amount = Quantity × Unit Price
Discount Amount = Gross Amount × Discount %
Net Amount = Gross Amount − Discount Amount
```

For the quotation:

```text
Subtotal = Sum of all Net Amounts
GST = Subtotal × GST %
Grand Total = Subtotal + GST
```

Example from the assignment:

```text
Quantity = 2
Unit Price = ₹25,000
Discount = 5%
GST = 18%

Gross = ₹50,000
Discount = ₹2,500
Subtotal = ₹47,500
GST = ₹8,550
Grand Total = ₹56,050
```

## 11. Optional features included

The assignment lists edit, search, filter, PDF, print, GST selection and dashboard as optional.

This implementation includes:

- Search
- Print
- GST percentage selection

Edit, PDF download and dashboard are intentionally not required for the 3–4 hour implementation target.

## 12. Submission checklist

Before submitting:

- [ ] GitHub repository is public/accessible to the evaluator
- [ ] Source code pushed
- [ ] `README.md` included
- [ ] `.env.example` included
- [ ] No `.env.local` or secrets committed
- [ ] Supabase database SQL executed
- [ ] Supabase Email Auth enabled
- [ ] Test account works
- [ ] Vercel deployment works
- [ ] Live Vercel URL copied
- [ ] Test login credentials prepared
- [ ] Login → quotation → save → view → delete tested
- [ ] Responsive layout checked

## Assignment submission format

Provide:

```text
GitHub Repository: https://github.com/YOUR_USERNAME/quotation-management-system
Live Vercel URL: https://YOUR_PROJECT.vercel.app

Test Login:
Email: YOUR_TEST_EMAIL
Password: YOUR_TEST_PASSWORD
```
