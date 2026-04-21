import { calculateProviderCosts } from './calculator.js';
import { renderResults } from './renderer.js';

// Toggle between input methods
const toggleButtons = document.querySelectorAll('.toggle-btn');
const specsInput = document.getElementById('specs-input');
const billInput = document.getElementById('bill-input');

toggleButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const method = btn.dataset.method;
    
    toggleButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    if (method === 'specs') {
      specsInput.classList.remove('hidden');
      billInput.classList.add('hidden');
    } else {
      specsInput.classList.add('hidden');
      billInput.classList.remove('hidden');
    }
  });
});

// Form submission
const form = document.getElementById('calculator-form');
const resultsSection = document.getElementById('results-section');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(form);
  const activeMethod = document.querySelector('.toggle-btn.active').dataset.method;
  
  let inputData;
  if (activeMethod === 'specs') {
    inputData = {
      type: 'specs',
      vcpus: parseInt(formData.get('vcpus')),
      ram: parseInt(formData.get('ram')),
      storage: parseInt(formData.get('storage')),
      bandwidth: parseFloat(formData.get('bandwidth')),
      currentProvider: formData.get('currentProvider'),
      includeSupport: formData.get('includeSupport') === 'on',
      includeHidden: formData.get('includeHidden') === 'on'
    };
  } else {
    inputData = {
      type: 'bill',
      monthlyBill: parseInt(formData.get('monthlyBill')),
      currentProvider: formData.get('billProvider'),
      includeSupport: formData.get('includeSupport') === 'on',
      includeHidden: formData.get('includeHidden') === 'on'
    };
  }
  
  // Calculate costs for all providers
  const results = calculateProviderCosts(inputData);
  
  // Render results
  renderResults(results, inputData);
  
  // Show results section
  resultsSection.classList.remove('hidden');
  resultsSection.scrollIntoView({ behavior: 'smooth' });
});

// Export PDF functionality
const exportBtn = document.getElementById('export-pdf');
const modal = document.getElementById('checkout-modal');
const closeModal = document.querySelector('.modal-close');
const checkoutButton = document.getElementById('checkout-button');

exportBtn.addEventListener('click', () => {
  modal.classList.add('active');
});

closeModal.addEventListener('click', () => {
  modal.classList.remove('active');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('active');
  }
});

checkoutButton.addEventListener('click', async () => {
  try {
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        calculationData: getCalculationData()
      })
    });
    
    const { url } = await response.json();
    window.location.href = url;
  } catch (error) {
    console.error('Checkout error:', error);
    alert('Failed to initiate checkout. Please try again.');
  }
});

function getCalculationData() {
  // Store current calculation in sessionStorage for PDF generation
  const resultsGrid = document.getElementById('comparison-grid');
  const savingsSummary = document.getElementById('savings-summary');
  const hiddenCosts = document.getElementById('hidden-costs-content');
  
  return {
    timestamp: new Date().toISOString(),
    results: resultsGrid.innerHTML,
    savings: savingsSummary.innerHTML,
    hiddenCosts: hiddenCosts.innerHTML
  };
}
