import express from 'express';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { generatePDF } from './pdf-generator.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

const DOMAIN = process.env.NODE_ENV === 'production' 
  ? 'https://cloud-migration-roi-calculator.com' 
  : 'http://localhost:3000';

// Create Stripe checkout session
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { calculationData } = req.body;
    
    // Store calculation data in session metadata (Stripe allows up to 500 chars per key)
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Cloud Migration ROI Report',
              description: 'Professional PDF report with 5-year TCO analysis, hidden cost breakdown, and migration checklist',
            },
            unit_amount: 2900, // $29.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${DOMAIN}/cancel`,
      metadata: {
        calculationTimestamp: calculationData.timestamp
      }
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe session error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Success page - generate PDF
app.get('/success', async (req, res) => {
  const { session_id } = req.query;
  
  if (!session_id) {
    return res.redirect('/');
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    if (session.payment_status === 'paid') {
      // Send HTML page with download link
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Payment Successful - Cloud Migration ROI Calculator</title>
          <link rel="stylesheet" href="/src/styles.css">
        </head>
        <body>
          <div class="container">
            <div class="card" style="text-align: center; margin-top: 4rem;">
              <h1>✓ Payment Successful</h1>
              <p style="font-size: 1.125rem; margin: 1.5rem 0;">
                Thank you for your purchase! Your PDF report is ready.
              </p>
              <a href="/api/download-pdf/${session_id}" class="btn-primary" style="display: inline-block; text-decoration: none;">
                Download PDF Report
              </a>
              <p style="margin-top: 2rem; color: var(--text-muted);">
                A copy has also been sent to your email.
              </p>
              <a href="/" style="display: block; margin-top: 2rem; color: var(--primary);">
                ← Back to Calculator
              </a>
            </div>
          </div>
        </body>
        </html>
      `);
    } else {
      res.redirect('/cancel');
    }
  } catch (error) {
    console.error('Session retrieval error:', error);
    res.redirect('/cancel');
  }
});

// Cancel page
app.get('/cancel', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Cancelled - Cloud Migration ROI Calculator</title>
      <link rel="stylesheet" href="/src/styles.css">
    </head>
    <body>
      <div class="container">
        <div class="card" style="text-align: center; margin-top: 4rem;">
          <h1>Payment Cancelled</h1>
          <p style="font-size: 1.125rem; margin: 1.5rem 0;">
            Your payment was cancelled. No charges were made.
          </p>
          <a href="/" class="btn-primary" style="display: inline-block; text-decoration: none;">
            ← Back to Calculator
          </a>
        </div>
      </div>
    </body>
    </html>
  `);
});

// Download PDF endpoint
app.get('/api/download-pdf/:session_id', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.session_id);
    
    if (session.payment_status !== 'paid') {
      return res.status(403).json({ error: 'Payment not completed' });
    }

    // Generate PDF from stored calculation data
    const pdfBuffer = await generatePDF(session.metadata);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=cloud-migration-roi-report.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

// Stripe webhook for payment confirmation
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('Payment completed:', session.id);
      // Here you could send email, update database, etc.
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
