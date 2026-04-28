// ============================================
// Payment Service — Razorpay Integration
// ============================================

import { setPremium, isPremium } from './storage.js';

// ---- CONFIGURATION ----
// HOW TO SET UP RAZORPAY:
// 1. Go to https://dashboard.razorpay.com/signup
// 2. Create account → Go to Settings → API Keys
// 3. Generate Test Key → Copy "Key ID" (starts with rzp_test_)
// 4. Replace the key below with your Key ID
// 5. For live payments, use your live key (starts with rzp_live_)
const CONFIG = {
    RAZORPAY_KEY: 'rzp_test_SipcZRnSPnuMKF',  // ← Paste your Razorpay Key ID here
    BUSINESS_NAME: 'ResumeKraft',
    BUSINESS_LOGO: '',
    THEME_COLOR: '#6C5CE7',
    CURRENCY: 'INR',
    TIERS: {
        premium: {
            name: 'Premium',
            amount: 9900,       // ₹99 in paise
            displayPrice: '₹99',
            description: 'All templates + No watermark + PDF export',
            features: [
                'All 4+ premium templates',
                'Clean PDF (no watermark)',
                'Custom colors & fonts',
                'Priority support'
            ]
        },
        pro: {
            name: 'Pro',
            amount: 19900,      // ₹199 in paise
            displayPrice: '₹199',
            description: 'Everything in Premium + AI features + Cover letter',
            features: [
                'Everything in Premium',
                'AI bullet point writer',
                'ATS score checker',
                'Cover letter generator',
                'Lifetime updates'
            ]
        }
    }
};

// ---- STATE ----
let razorpayLoaded = false;

// ---- LOAD RAZORPAY SDK ----
function loadRazorpaySDK() {
    return new Promise((resolve, reject) => {
        if (razorpayLoaded || typeof window.Razorpay !== 'undefined') {
            razorpayLoaded = true;
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => {
            razorpayLoaded = true;
            resolve();
        };
        script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
        document.head.appendChild(script);
    });
}

// ---- CHECK IF KEY IS CONFIGURED ----
function isKeyConfigured() {
    return CONFIG.RAZORPAY_KEY && CONFIG.RAZORPAY_KEY.length > 5 && CONFIG.RAZORPAY_KEY.startsWith('rzp_');
}

// ---- INITIATE PAYMENT ----
export async function initiatePayment(tier = 'premium', callbacks = {}) {
    const tierConfig = CONFIG.TIERS[tier];
    if (!tierConfig) {
        console.error('Invalid tier:', tier);
        return false;
    }

    // If Razorpay key is configured → use real Razorpay checkout
    if (isKeyConfigured()) {
        try {
            await loadRazorpaySDK();
            return openRazorpayCheckout(tier, tierConfig, callbacks);
        } catch (err) {
            console.error('Failed to load Razorpay:', err);
            callbacks.onFailure?.({ description: 'Failed to load payment gateway' });
            return false;
        }
    }

    // No key configured → show setup instructions modal
    return showSetupRequiredModal(tier, tierConfig, callbacks);
}

// ---- REAL RAZORPAY CHECKOUT ----
function openRazorpayCheckout(tier, tierConfig, callbacks) {
    return new Promise((resolve) => {
        const options = {
            key: CONFIG.RAZORPAY_KEY,
            amount: tierConfig.amount,
            currency: CONFIG.CURRENCY,
            name: CONFIG.BUSINESS_NAME,
            description: `${tierConfig.name} Plan — ${tierConfig.description}`,
            image: CONFIG.BUSINESS_LOGO || undefined,
            handler: function (response) {
                const paymentData = {
                    paymentId: response.razorpay_payment_id,
                    tier: tier,
                    amount: tierConfig.amount,
                    timestamp: Date.now()
                };

                setPremium(true);
                savePaymentRecord(paymentData);
                callbacks.onSuccess?.(paymentData);
                resolve(true);
            },
            prefill: {
                name: callbacks.userName || '',
                email: callbacks.userEmail || '',
                contact: callbacks.userPhone || ''
            },
            notes: {
                tier: tier,
                product: 'ResumeKraft'
            },
            theme: {
                color: CONFIG.THEME_COLOR
            },
            modal: {
                ondismiss: function () {
                    callbacks.onDismiss?.();
                    resolve(false);
                }
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
            callbacks.onFailure?.({
                code: response.error.code,
                description: response.error.description,
                reason: response.error.reason
            });
            resolve(false);
        });
        rzp.open();
    });
}

// ---- SETUP REQUIRED MODAL (when no Razorpay key) ----
function showSetupRequiredModal(tier, tierConfig, callbacks) {
    return new Promise((resolve) => {
        const existing = document.querySelector('.payment-setup-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'download-modal-overlay payment-setup-overlay';
        overlay.innerHTML = `
      <div class="download-modal" style="max-width: 520px;">
        <div style="margin-bottom: var(--space-4);">
          <span style="font-size: 48px;">⚙️</span>
        </div>
        <h3>Razorpay Setup Required</h3>
        <p style="margin-bottom: var(--space-4);">
          To accept real payments of <strong>${tierConfig.displayPrice}</strong>, 
          you need to configure your Razorpay API key.
        </p>
        
        <div style="text-align: left; background: var(--color-bg-elevated); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: var(--space-4); margin-bottom: var(--space-6);">
          <p style="font-size: var(--text-sm); font-weight: var(--font-semibold); margin-bottom: var(--space-3);">
            📋 Setup Steps:
          </p>
          <ol style="font-size: var(--text-xs); color: var(--color-text-secondary); padding-left: var(--space-5); display: flex; flex-direction: column; gap: var(--space-2);">
            <li>Go to <a href="https://dashboard.razorpay.com/signup" target="_blank" style="color: var(--color-primary-light);">dashboard.razorpay.com</a></li>
            <li>Sign up & go to <strong>Settings → API Keys</strong></li>
            <li>Generate a <strong>Test Key</strong></li>
            <li>Open <code style="background: var(--color-bg-input); padding: 1px 4px; border-radius: 3px;">src/services/payment.js</code></li>
            <li>Paste your key in the <code style="background: var(--color-bg-input); padding: 1px 4px; border-radius: 3px;">RAZORPAY_KEY</code> field</li>
          </ol>
        </div>

        <div class="download-options">
          <button class="btn btn-primary" id="setupUnlockDemo" style="width:100%;">
            🔓 Unlock for Testing (Demo Only)
          </button>
          <button class="btn btn-secondary btn-small" id="setupCloseBtn" style="width:100%;">
            Close
          </button>
        </div>
        
        <p style="font-size: 10px; color: var(--color-text-muted); margin-top: var(--space-3);">
          Demo unlock is for development testing only. Real users will see Razorpay checkout.
        </p>
      </div>
    `;

        document.body.appendChild(overlay);

        // Demo unlock for testing
        overlay.querySelector('#setupUnlockDemo').addEventListener('click', () => {
            const paymentData = {
                paymentId: 'demo_' + Date.now(),
                tier: tier,
                amount: tierConfig.amount,
                timestamp: Date.now(),
                demo: true
            };

            setPremium(true);
            savePaymentRecord(paymentData);
            overlay.remove();
            callbacks.onSuccess?.(paymentData);
            resolve(true);
        });

        // Close
        overlay.querySelector('#setupCloseBtn').addEventListener('click', () => {
            overlay.remove();
            callbacks.onDismiss?.();
            resolve(false);
        });

        // Click outside to close
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.remove();
                callbacks.onDismiss?.();
                resolve(false);
            }
        });
    });
}

// ---- PAYMENT RECORDS ----
const PAYMENT_RECORDS_KEY = 'resumekraft_payments';

function savePaymentRecord(data) {
    try {
        const records = JSON.parse(localStorage.getItem(PAYMENT_RECORDS_KEY) || '[]');
        records.push(data);
        localStorage.setItem(PAYMENT_RECORDS_KEY, JSON.stringify(records));
    } catch (e) {
        console.warn('Failed to save payment record:', e);
    }
}

export function getPaymentRecords() {
    try {
        return JSON.parse(localStorage.getItem(PAYMENT_RECORDS_KEY) || '[]');
    } catch (e) {
        return [];
    }
}

// ---- EXPORTS ----
export function getTierConfig(tier = 'premium') {
    return CONFIG.TIERS[tier] || CONFIG.TIERS.premium;
}

export function getAllTiers() {
    return CONFIG.TIERS;
}

export { isKeyConfigured };
