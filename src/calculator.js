// Provider pricing data (2026 rates, including hidden costs)
const providerPricing = {
  aws: {
    name: 'AWS',
    compute: 0.096, // per vCPU-hour (t3.xlarge equivalent)
    ram: 0.0048, // per GB-hour
    storage: 0.10, // per GB-month (gp3)
    bandwidth: 0.09, // per GB egress
    supportMultiplier: 0.15, // Business support
    hiddenCosts: {
      egress: 0.09, // Not advertised prominently
      apiCalls: 50, // CloudWatch, CloudTrail, etc.
      dataTransfer: 0.01, // Inter-AZ
      reservedPenalty: 0.12 // If you don't use reserved instances
    }
  },
  gcp: {
    name: 'Google Cloud',
    compute: 0.089,
    ram: 0.0045,
    storage: 0.08,
    bandwidth: 0.12, // Higher egress than AWS
    supportMultiplier: 0.12,
    hiddenCosts: {
      egress: 0.12,
      apiCalls: 40,
      dataTransfer: 0.01,
      reservedPenalty: 0.10
    }
  },
  azure: {
    name: 'Microsoft Azure',
    compute: 0.094,
    ram: 0.0047,
    storage: 0.09,
    bandwidth: 0.087,
    supportMultiplier: 0.15,
    hiddenCosts: {
      egress: 0.087,
      apiCalls: 45,
      dataTransfer: 0.012,
      reservedPenalty: 0.11
    }
  },
  digitalocean: {
    name: 'DigitalOcean',
    compute: 0.062,
    ram: 0.003,
    storage: 0.10,
    bandwidth: 0, // Free egress up to bandwidth limit
    supportMultiplier: 0, // Included in base price
    hiddenCosts: {
      egress: 0.01, // After free tier
      apiCalls: 0,
      dataTransfer: 0,
      reservedPenalty: 0
    }
  },
  hetzner: {
    name: 'Hetzner',
    compute: 0.025, // Dedicated vCPU pricing
    ram: 0.0015,
    storage: 0.045,
    bandwidth: 0, // Free unlimited egress
    supportMultiplier: 0,
    hiddenCosts: {
      egress: 0,
      apiCalls: 0,
      dataTransfer: 0,
      reservedPenalty: 0
    }
  },
  baremetal: {
    name: 'Bare Metal (Colocation)',
    compute: 0.015, // Amortized hardware cost
    ram: 0.001,
    storage: 0.03,
    bandwidth: 0.005, // Colo bandwidth
    supportMultiplier: 0.08, // Managed services optional
    hiddenCosts: {
      egress: 0,
      apiCalls: 0,
      dataTransfer: 0,
      reservedPenalty: 0,
      upfrontHardware: 15000, // One-time server purchase
      maintenanceYearly: 2400 // Staff time
    }
  }
};

export function calculateProviderCosts(inputData) {
  const providers = ['aws', 'gcp', 'azure', 'digitalocean', 'hetzner', 'baremetal'];
  const results = {};
  
  providers.forEach(provider => {
    if (inputData.type === 'specs') {
      results[provider] = calculateFromSpecs(provider, inputData);
    } else {
      results[provider] = estimateFromBill(provider, inputData);
    }
  });
  
  return results;
}

function calculateFromSpecs(provider, data) {
  const pricing = providerPricing[provider];
  const hoursPerMonth = 730;
  const monthsPerYear = 12;
  
  // Base costs
  const computeCost = data.vcpus * pricing.compute * hoursPerMonth;
  const ramCost = data.ram * pricing.ram * hoursPerMonth;
  const storageCost = data.storage * pricing.storage;
  const bandwidthCost = data.bandwidth * 1000 * pricing.bandwidth; // TB to GB
  
  let monthlyCost = computeCost + ramCost + storageCost + bandwidthCost;
  
  // Support costs
  let supportCost = 0;
  if (data.includeSupport && pricing.supportMultiplier > 0) {
    supportCost = monthlyCost * pricing.supportMultiplier;
    monthlyCost += supportCost;
  }
  
  // Hidden costs
  let hiddenCostTotal = 0;
  const hiddenCostBreakdown = {};
  
  if (data.includeHidden) {
    const hidden = pricing.hiddenCosts;
    
    if (hidden.egress > 0) {
      const egressCost = data.bandwidth * 1000 * hidden.egress;
      hiddenCostBreakdown.egress = egressCost;
      hiddenCostTotal += egressCost;
    }
    
    if (hidden.apiCalls > 0) {
      hiddenCostBreakdown.apiCalls = hidden.apiCalls;
      hiddenCostTotal += hidden.apiCalls;
    }
    
    if (hidden.dataTransfer > 0) {
      const transferCost = data.bandwidth * 1000 * 0.2 * hidden.dataTransfer; // 20% inter-AZ
      hiddenCostBreakdown.dataTransfer = transferCost;
      hiddenCostTotal += transferCost;
    }
    
    if (hidden.reservedPenalty > 0) {
      const penaltyCost = computeCost * hidden.reservedPenalty;
      hiddenCostBreakdown.reservedPenalty = penaltyCost;
      hiddenCostTotal += penaltyCost;
    }
    
    monthlyCost += hiddenCostTotal;
  }
  
  // Calculate 1, 3, 5 year projections
  const yearlyGrowth = 1.08; // 8% infrastructure growth per year
  let year1 = monthlyCost * monthsPerYear;
  let year3 = 0;
  let year5 = 0;
  
  for (let i = 0; i < 5; i++) {
    const yearCost = monthlyCost * Math.pow(yearlyGrowth, i) * monthsPerYear;
    if (i < 3) year3 += yearCost;
    year5 += yearCost;
  }
  
  // Bare metal upfront costs
  if (provider === 'baremetal') {
    year1 += pricing.hiddenCosts.upfrontHardware;
    year3 += pricing.hiddenCosts.upfrontHardware;
    year5 += pricing.hiddenCosts.upfrontHardware * 2; // Replace after 3 years
    
    year1 += pricing.hiddenCosts.maintenanceYearly;
    year3 += pricing.hiddenCosts.maintenanceYearly * 3;
    year5 += pricing.hiddenCosts.maintenanceYearly * 5;
  }
  
  return {
    provider: pricing.name,
    monthly: Math.round(monthlyCost),
    year1: Math.round(year1),
    year3: Math.round(year3),
    year5: Math.round(year5),
    breakdown: {
      compute: Math.round(computeCost),
      ram: Math.round(ramCost),
      storage: Math.round(storageCost),
      bandwidth: Math.round(bandwidthCost),
      support: Math.round(supportCost),
      hidden: Math.round(hiddenCostTotal)
    },
    hiddenCosts: hiddenCostBreakdown
  };
}

function estimateFromBill(provider, data) {
  // Reverse-engineer specs from current bill
  const currentPricing = providerPricing[data.currentProvider];
  const newPricing = providerPricing[provider];
  
  // Estimate ratio
  const currentBaseCost = currentPricing.compute + currentPricing.ram;
  const newBaseCost = newPricing.compute + newPricing.ram;
  const costRatio = newBaseCost / currentBaseCost;
  
  let estimatedMonthlyCost = data.monthlyBill * costRatio;
  
  // Adjust for support
  if (data.includeSupport) {
    const currentSupport = data.monthlyBill * currentPricing.supportMultiplier;
    const newSupport = estimatedMonthlyCost * newPricing.supportMultiplier;
    estimatedMonthlyCost = estimatedMonthlyCost - currentSupport + newSupport;
  }
  
  // Adjust for hidden costs
  if (data.includeHidden) {
    const currentHidden = Object.values(currentPricing.hiddenCosts).reduce((a, b) => 
      typeof b === 'number' ? a + b : a, 0);
    const newHidden = Object.values(newPricing.hiddenCosts).reduce((a, b) => 
      typeof b === 'number' ? a + b : a, 0);
    
    estimatedMonthlyCost = estimatedMonthlyCost + (newHidden - currentHidden);
  }
  
  const monthsPerYear = 12;
  const yearlyGrowth = 1.08;
  
  let year1 = estimatedMonthlyCost * monthsPerYear;
  let year3 = 0;
  let year5 = 0;
  
  for (let i = 0; i < 5; i++) {
    const yearCost = estimatedMonthlyCost * Math.pow(yearlyGrowth, i) * monthsPerYear;
    if (i < 3) year3 += yearCost;
    year5 += yearCost;
  }
  
  return {
    provider: newPricing.name,
    monthly: Math.round(estimatedMonthlyCost),
    year1: Math.round(year1),
    year3: Math.round(year3),
    year5: Math.round(year5),
    breakdown: {
      estimated: true
    },
    hiddenCosts: {}
  };
}
