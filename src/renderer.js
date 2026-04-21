export function renderResults(results, inputData) {
  const comparisonGrid = document.getElementById('comparison-grid');
  const savingsSummary = document.getElementById('savings-summary');
  const hiddenCostsContent = document.getElementById('hidden-costs-content');
  
  // Find best value (lowest 5-year cost)
  let bestValue = null;
  let bestCost = Infinity;
  
  Object.entries(results).forEach(([key, data]) => {
    if (data.year5 < bestCost) {
      bestCost = data.year5;
      bestValue = key;
    }
  });
  
  // Render provider cards
  comparisonGrid.innerHTML = Object.entries(results)
    .sort((a, b) => a[1].year5 - b[1].year5)
    .map(([key, data]) => {
      const isBest = key === bestValue;
      const currentProvider = inputData.currentProvider || inputData.billProvider;
      
      return `
        <div class="provider-card ${isBest ? 'best-value' : ''}">
          ${isBest ? '<span class="badge">Best Value</span>' : ''}
          <h4>${data.provider}</h4>
          <div class="cost-display">$${data.year5.toLocaleString()}</div>
          <div class="cost-period">5-year total cost</div>
          <div class="cost-breakdown">
            <div class="cost-breakdown-item">
              <span>Monthly</span>
              <strong>$${data.monthly.toLocaleString()}</strong>
            </div>
            <div class="cost-breakdown-item">
              <span>Year 1</span>
              <strong>$${data.year1.toLocaleString()}</strong>
            </div>
            <div class="cost-breakdown-item">
              <span>Year 3</span>
              <strong>$${data.year3.toLocaleString()}</strong>
            </div>
            ${data.breakdown.compute ? `
              <div class="cost-breakdown-item" style="margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid var(--border);">
                <span>Compute</span>
                <span>$${data.breakdown.compute}</span>
              </div>
              <div class="cost-breakdown-item">
                <span>RAM</span>
                <span>$${data.breakdown.ram}</span>
              </div>
              <div class="cost-breakdown-item">
                <span>Storage</span>
                <span>$${data.breakdown.storage}</span>
              </div>
              <div class="cost-breakdown-item">
                <span>Bandwidth</span>
                <span>$${data.breakdown.bandwidth}</span>
              </div>
              ${data.breakdown.support > 0 ? `
                <div class="cost-breakdown-item">
                  <span>Support</span>
                  <span>$${data.breakdown.support}</span>
                </div>
              ` : ''}
              ${data.breakdown.hidden > 0 ? `
                <div class="cost-breakdown-item">
                  <span>Hidden Costs</span>
                  <span>$${data.breakdown.hidden}</span>
                </div>
              ` : ''}
            ` : ''}
          </div>
        </div>
      `;
    })
    .join('');
  
  // Calculate savings
  const currentProviderKey = inputData.currentProvider || inputData.billProvider;
  const currentCost = results[currentProviderKey].year5;
  const bestNewCost = bestCost;
  const savings = currentCost - bestNewCost;
  const savingsPercent = ((savings / currentCost) * 100).toFixed(1);
  
  savingsSummary.innerHTML = `
    <h3>Maximum 5-Year Savings</h3>
    <div class="savings-amount">$${savings.toLocaleString()}</div>
    <div class="savings-percentage">${savingsPercent}% reduction vs. current provider</div>
    <p style="margin-top: 1rem; opacity: 0.9;">
      By migrating from ${results[currentProviderKey].provider} to ${results[bestValue].provider}
    </p>
  `;
  
  // Render hidden costs breakdown
  if (inputData.includeHidden) {
    const allHiddenCosts = {};
    
    Object.entries(results).forEach(([key, data]) => {
      if (data.hiddenCosts) {
        Object.entries(data.hiddenCosts).forEach(([costType, amount]) => {
          if (!allHiddenCosts[costType]) {
            allHiddenCosts[costType] = {};
          }
          allHiddenCosts[costType][data.provider] = amount;
        });
      }
    });
    
    const hiddenCostDescriptions = {
      egress: 'Data transfer OUT charges - often 10x higher than advertised compute costs',
      apiCalls: 'Monitoring, logging, and management API charges - billed per million calls',
      dataTransfer: 'Inter-availability zone transfer fees - charged even within same region',
      reservedPenalty: 'Extra cost when NOT using reserved instances (marketing vs. on-demand pricing gap)'
    };
    
    hiddenCostsContent.innerHTML = `
      <ul>
        ${Object.entries(allHiddenCosts).map(([costType, providers]) => {
          const maxCost = Math.max(...Object.values(providers));
          const tooltip = hiddenCostDescriptions[costType] || '';
          
          return `
            <li class="hidden-cost-item">
              <div>
                <strong>${formatCostType(costType)}</strong>
                <span class="tooltip" data-tooltip="${tooltip}">ℹ️</span>
              </div>
              <div>
                ${Object.entries(providers).map(([provider, amount]) => `
                  <div>${provider}: $${Math.round(amount)}/mo</div>
                `).join('')}
              </div>
            </li>
          `;
        }).join('')}
      </ul>
    `;
  } else {
    hiddenCostsContent.innerHTML = '<p>Enable "Include hidden costs" to see fee breakdown</p>';
  }
}

function formatCostType(type) {
  const formatted = {
    egress: 'Egress Fees',
    apiCalls: 'API & Monitoring Charges',
    dataTransfer: 'Inter-AZ Transfer',
    reservedPenalty: 'Reserved Instance Penalty'
  };
  return formatted[type] || type;
}
