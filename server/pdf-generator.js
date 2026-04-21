import puppeteer from 'puppeteer';

export async function generatePDF(metadata) {
  // In production, you'd reconstruct the full calculation from metadata
  // For now, we'll generate a template PDF
  
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    
    // Generate HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            padding: 2rem;
            color: #1e293b;
          }
          .header {
            border-bottom: 3px solid #2563eb;
            padding-bottom: 1rem;
            margin-bottom: 2rem;
          }
          h1 {
            font-size: 2rem;
            margin-bottom: 0.5rem;
          }
          .subtitle {
            color: #64748b;
          }
          .section {
            margin-bottom: 2rem;
          }
          .section h2 {
            font-size: 1.5rem;
            margin-bottom: 1rem;
            color: #2563eb;
          }
          .comparison-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1rem;
          }
          .comparison-table th,
          .comparison-table td {
            padding: 0.75rem;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
          }
          .comparison-table th {
            background: #f8fafc;
            font-weight: 600;
          }
          .highlight {
            background: #dbeafe;
            font-weight: 600;
          }
          .savings-box {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 2rem;
            border-radius: 0.5rem;
            text-align: center;
            margin: 2rem 0;
          }
          .savings-amount {
            font-size: 3rem;
            font-weight: 700;
            margin: 1rem 0;
          }
          .checklist {
            list-style: none;
            padding: 0;
          }
          .checklist li {
            padding: 0.5rem 0;
            padding-left: 2rem;
            position: relative;
          }
          .checklist li:before {
            content: "□";
            position: absolute;
            left: 0;
            font-size: 1.25rem;
          }
          .footer {
            margin-top: 4rem;
            padding-top: 2rem;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            color: #64748b;
            font-size: 0.875rem;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Cloud Migration ROI Report</h1>
          <p class="subtitle">5-Year Total Cost of Ownership Analysis</p>
          <p class="subtitle">Generated: ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <h2>Executive Summary</h2>
          <p>
            This report provides a comprehensive 5-year TCO comparison between major cloud providers
            and cost-effective alternatives. Hidden costs such as egress fees, support contracts,
            and reserved instance penalties are included to provide accurate projections.
          </p>
        </div>

        <div class="savings-box">
          <div>Maximum 5-Year Savings</div>
          <div class="savings-amount">$XXX,XXX</div>
          <div>XX% reduction vs. current provider</div>
        </div>

        <div class="section">
          <h2>5-Year Cost Comparison</h2>
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Monthly</th>
                <th>Year 1</th>
                <th>Year 3</th>
                <th>Year 5</th>
              </tr>
            </thead>
            <tbody>
              <tr class="highlight">
                <td><strong>Hetzner</strong></td>
                <td>$X,XXX</td>
                <td>$XX,XXX</td>
                <td>$XXX,XXX</td>
                <td>$XXX,XXX</td>
              </tr>
              <tr>
                <td>DigitalOcean</td>
                <td>$X,XXX</td>
                <td>$XX,XXX</td>
                <td>$XXX,XXX</td>
                <td>$XXX,XXX</td>
              </tr>
              <tr>
                <td>AWS</td>
                <td>$X,XXX</td>
                <td>$XX,XXX</td>
                <td>$XXX,XXX</td>
                <td>$XXX,XXX</td>
              </tr>
              <tr>
                <td>Google Cloud</td>
                <td>$X,XXX</td>
                <td>$XX,XXX</td>
                <td>$XXX,XXX</td>
                <td>$XXX,XXX</td>
              </tr>
              <tr>
                <td>Azure</td>
                <td>$X,XXX</td>
                <td>$XX,XXX</td>
                <td>$XXX,XXX</td>
                <td>$XXX,XXX</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>Hidden Cost Breakdown</h2>
          <p><strong>Egress Fees:</strong> Data transfer OUT charges, often 10x compute costs</p>
          <p><strong>API Charges:</strong> Monitoring, logging, management API calls</p>
          <p><strong>Inter-AZ Transfer:</strong> Charges even within same region</p>
          <p><strong>Reserved Instance Penalty:</strong> Marketing vs. on-demand pricing gap</p>
        </div>

        <div class="section">
          <h2>Migration Checklist</h2>
          <ul class="checklist">
            <li>Audit current infrastructure dependencies</li>
            <li>Identify managed services that need alternatives</li>
            <li>Plan data migration strategy (avoid egress fees)</li>
            <li>Set up VPN/networking in new provider</li>
            <li>Create staging environment for testing</li>
            <li>Document configuration as Infrastructure-as-Code</li>
            <li>Train team on new provider's tools</li>
            <li>Implement monitoring and alerting</li>
            <li>Execute migration in phases (not big bang)</li>
            <li>Run parallel for 30 days before full cutover</li>
            <li>Cancel old provider after validation period</li>
            <li>Track actual costs vs. projections monthly</li>
          </ul>
        </div>

        <div class="section">
          <h2>Assumptions & Methodology</h2>
          <p>
            • 8% year-over-year infrastructure growth<br>
            • Premium support included where applicable<br>
            • Hidden costs based on industry averages<br>
            • Pricing current as of ${new Date().toLocaleDateString()}<br>
            • Bare metal includes hardware refresh at year 3
          </p>
        </div>

        <div class="footer">
          <p>Cloud Migration ROI Calculator • https://cloud-migration-roi-calculator.com</p>
          <p>This report is for informational purposes. Actual costs may vary based on usage patterns.</p>
        </div>
      </body>
      </html>
    `;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      }
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}
