# Cloud Migration ROI Calculator

**Calculate 5-year TCO comparisons between hyperscale cloud providers and cost-effective alternatives—with hidden costs exposed.**

## What is this?

Cloud Migration ROI Calculator is an interactive web application that helps engineering teams justify infrastructure decisions to finance stakeholders. It compares total cost of ownership (TCO) across AWS, GCP, Azure, Hetzner, DigitalOcean, and bare metal deployments over 5 years—surfacing hidden costs like egress fees, premium support contracts, and scaling lock-in that vendor marketing pages obscure. Generate professional PDF reports that speak finance's language.

## Features

- **Multi-provider TCO comparison**: AWS, GCP, Azure, Hetzner, DigitalOcean, bare metal
- **Hidden cost explainers**: Egress fees, support contracts, reserved instance lock-in, scaling taxes
- **Flexible input**: Import current cloud bills or specify infrastructure specs (vCPUs, RAM, storage, bandwidth)
- **Professional PDF export**: Executive summaries + technical migration checklists for stakeholder presentations
- **1/3/5-year projections**: Confidence intervals and cost breakdowns by category
- **Interactive visualizations**: Charts and side-by-side comparisons

## Quick Start

### Installation

```bash
# Clone and install dependencies
npm install

# Set up environment
cp .env.example .env

# Start development server
npm run dev

# Build for production
npm run build
```

### Prerequisites

- Node.js 18+
- NPM or Yarn

## Usage

### Basic Calculator

1. Enter current infrastructure costs or upload a cloud bill breakdown
2. Select providers to compare
3. View 5-year TCO projections with cost breakdowns
4. Toggle hidden costs on/off to see their impact

### Generate PDF Report

```javascript
// PDF export includes:
// - Executive summary
// - 5-year cost projections
// - Hidden cost analysis
// - Migration checklist
// - Recommendation summary
```

Export formats support custom branding for consultants selling migrations to enterprise clients.

### Affiliate Tracking

Share calculator results with UTM parameters to track Hetzner and DigitalOcean signups:

```
https://example.com/calculator?ref=utm_source=organic&utm_medium=calculator
```

## Tech Stack

- **Frontend**: Vanilla JavaScript, Vite
- **Styling**: CSS3 with responsive design
- **PDF Generation**: Server-side PDF renderer (Node.js)
- **Backend**: Express.js
- **Visualization**: Chart.js or similar

## Environment Variables

```env
# .env
VITE_API_URL=http://localhost:3000
VITE_AFFILIATE_HETZNER=your_affiliate_code
VITE_AFFILIATE_DO=your_affiliate_code
```

## Project Structure

```
.
├── index.html              # Entry point
├── src/
│   ├── main.js            # App initialization
│   ├── calculator.js      # TCO calculation logic
│   ├── renderer.js        # UI rendering
│   └── styles.css         # Styling
├── server/
│   ├── index.js           # Express server
│   └── pdf-generator.js   # PDF export engine
├── package.json
└── vite.config.js
```

## Monetization

**Freemium model**:
- Basic calculator: Free (lead generation)
- PDF export with custom branding: $29 one-time (target: migration consultants)
- Affiliate commissions: 10% per Hetzner/DigitalOcean signup (~$50-200/conversion)

See [MONETIZATION.md](./MONETIZATION.md) for detailed strategy.

## License

MIT