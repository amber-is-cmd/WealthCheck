# WealthCheck - Personal Wealth Tracker

A comprehensive personal wealth tracking web application that allows users to track their stocks, cryptocurrency, cash, and real estate holdings. Features an interactive dashboard with portfolio allocation pie chart and historical wealth line chart.

![WealthCheck Dashboard Preview](https://via.placeholder.com/800x400?text=WealthCheck+Dashboard)

## Features

### Authentication System
- Email/password signup with email verification
- Login with email/password
- TOTP-based two-factor authentication (2FA) compatible with Google Authenticator, Authy
- QR code display during 2FA setup
- Protected routes with automatic redirect
- Forgot password flow with email reset link

### Asset Management
Four asset types supported:
- **Stocks** - Track with ticker symbol, quantity, and purchase price. Live prices from Alpha Vantage API
- **Cryptocurrency** - Track with symbol (BTC, ETH, etc.), quantity, and purchase price. Live prices from CoinGecko API
- **Cash** - Track bank accounts and savings with manual entry
- **Real Estate** - Track properties with estimated value and purchase price

Asset operations:
- Add, edit, delete assets via modal forms
- Stock/crypto symbol autocomplete search
- Automatic gain/loss calculation
- Price caching to avoid API rate limits

### Dashboard & Visualizations
- **Portfolio Summary** - Total value, today's change, breakdown by asset type
- **Pie Chart** - Interactive allocation chart with toggle between percentage and dollar views
- **Line Chart** - Historical wealth over time with time frame selector (1D, 1W, 1M, 3M, 6M, 1Y, ALL)
- Responsive design for mobile and desktop

## Tech Stack

- **Framework**: Next.js 14 with App Router and TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Charts**: Recharts
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod validation

## Getting Started

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works)
- Optional: Alpha Vantage API key for stock prices

### 1. Clone the Repository

```bash
git clone https://github.com/amber-is-cmd/WealthCheck.git
cd WealthCheck
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase-schema.sql`
3. Enable Email Auth in Authentication > Providers
4. Copy your project URL and anon key from Settings > API

### 4. Configure Environment Variables

Copy the example env file:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your-api-key  # Optional
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Deployment to GitHub Pages

### Automatic Deployment

The repository includes a GitHub Actions workflow that automatically builds and deploys to GitHub Pages on push to `main`.

1. Go to your repository Settings > Pages
2. Under "Build and deployment", select "GitHub Actions"
3. Add your Supabase credentials as repository secrets:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY` (optional)
4. Push to the `main` branch to trigger deployment

### Manual Deployment

```bash
# Build the static export
npm run build

# The output is in the 'out' directory
# Deploy to any static hosting service
```

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Auth pages (login, signup, etc.)
│   ├── (protected)/         # Protected pages (dashboard, assets, settings)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             # Landing page
├── components/
│   ├── assets/              # Asset management components
│   ├── auth/                # Auth form components
│   ├── charts/              # Chart components
│   ├── dashboard/           # Dashboard components
│   ├── layout/              # Layout components
│   ├── providers/           # React providers
│   └── ui/                  # Reusable UI components
├── lib/
│   ├── hooks/               # Custom React hooks
│   ├── services/            # External API services
│   ├── store/               # Zustand stores
│   ├── supabase/            # Supabase client and database
│   ├── types/               # TypeScript types
│   ├── utils/               # Utility functions
│   └── validations/         # Zod schemas
```

## Database Schema

The app uses three main tables:

- **profiles** - User profile with 2FA settings
- **assets** - User assets (stocks, crypto, cash, real estate)
- **portfolio_snapshots** - Historical portfolio values for charts

See `supabase-schema.sql` for the complete schema with RLS policies.

## API Integrations

### Stock Prices
Uses Alpha Vantage API for real-time stock prices. Get a free API key at [alphavantage.co](https://www.alphavantage.co/support/#api-key).

### Crypto Prices
Uses CoinGecko API (free, no key required) for cryptocurrency prices.

### Demo Mode
If API keys are not configured, the app uses demo prices with realistic variations.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend as a service
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Recharts](https://recharts.org/) - Chart library
- [Zustand](https://zustand-demo.pmnd.rs/) - State management
