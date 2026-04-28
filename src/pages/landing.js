// ============================================
// Landing Page
// ============================================

export function renderLanding(container) {
    container.innerHTML = `
    <!-- Navbar -->
    <nav class="navbar" id="navbar">
      <div class="container">
        <a href="#home" class="logo">
          <div class="logo-icon">R</div>
          ResumeKraft
        </a>
        <div class="nav-links">
          <a href="#features">Features</a>
          <a href="#templates-section">Templates</a>
          <a href="#pricing">Pricing</a>
          <a href="#editor" class="btn btn-primary btn-small">Build Resume →</a>
        </div>
      </div>
    </nav>

    <!-- Hero -->
    <section class="hero" id="hero">
      <div class="hero-grid"></div>
      <div class="container">
        <div class="hero-badge animate-fade-in-down">
          <span class="hero-badge-dot"></span>
          No signup required • Start building in 10 seconds
        </div>
        <h1 class="animate-fade-in-up delay-1">
          Build Resumes That<br>
          <span class="gradient-text">Actually Get You Hired</span>
        </h1>
        <p class="hero-subtitle animate-fade-in-up delay-2">
          Professional, ATS-friendly resumes in minutes. Choose from stunning templates, 
          get AI-powered suggestions, and download polished PDFs — all without creating an account.
        </p>
        <div class="hero-cta animate-fade-in-up delay-3">
          <a href="#editor" class="btn btn-primary btn-large">
            ✨ Build Your Resume Free
          </a>
          <a href="#templates-section" class="btn btn-secondary btn-large">
            View Templates
          </a>
        </div>
        <div class="hero-stats animate-fade-in-up delay-5">
          <div class="hero-stat">
            <div class="hero-stat-value">4+</div>
            <div class="hero-stat-label">Premium Templates</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">100%</div>
            <div class="hero-stat-label">ATS Compatible</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">₹99</div>
            <div class="hero-stat-label">One-time Price</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features" id="features">
      <div class="container">
        <div class="section-header">
          <span class="badge">Features</span>
          <h2>Everything You Need to Land Your Dream Job</h2>
          <p>Powerful tools that make resume building effortless and effective</p>
        </div>
        <div class="features-grid">
          ${renderFeatureCards()}
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="how-it-works" id="how-it-works">
      <div class="container">
        <div class="section-header">
          <span class="badge">Simple Process</span>
          <h2>Ready in 4 Simple Steps</h2>
          <p>From blank page to professional resume in minutes</p>
        </div>
        <div class="steps-grid">
          <div class="step-card">
            <div class="step-number">1</div>
            <h3>Enter Your Details</h3>
            <p>Fill in your experience, education, and skills through our guided form</p>
          </div>
          <div class="step-card">
            <div class="step-number">2</div>
            <h3>Pick a Template</h3>
            <p>Choose from 4+ professionally designed templates that are ATS-friendly</p>
          </div>
          <div class="step-card">
            <div class="step-number">3</div>
            <h3>Preview & Polish</h3>
            <p>See your resume come alive in real-time and make adjustments instantly</p>
          </div>
          <div class="step-card">
            <div class="step-number">4</div>
            <h3>Download PDF</h3>
            <p>Export a pixel-perfect PDF ready to send to recruiters and companies</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Templates -->
    <section class="templates-section" id="templates-section">
      <div class="container">
        <div class="section-header">
          <span class="badge">Templates</span>
          <h2>Stunning Templates That Recruiters Love</h2>
          <p>Each template is crafted to pass ATS filters while looking professional</p>
        </div>
        <div class="templates-showcase">
          ${renderTemplateCards()}
        </div>
      </div>
    </section>

    <!-- Pricing -->
    <section class="pricing" id="pricing">
      <div class="container">
        <div class="section-header">
          <span class="badge">Pricing</span>
          <h2>Simple, Transparent Pricing</h2>
          <p>No hidden fees, no subscriptions. Pay once, download forever.</p>
        </div>
        <div class="pricing-grid">
          ${renderPricingCards()}
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-box">
          <h2>Ready to Build Your Perfect Resume?</h2>
          <p>Join thousands of job seekers who landed their dream jobs with ResumeKraft</p>
          <a href="#editor" class="btn btn-primary btn-large">✨ Start Building — It's Free</a>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-text">© 2026 ResumeKraft. All rights reserved.</div>
        <div class="footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Contact</a>
        </div>
      </div>
    </footer>
  `;

    // Navbar scroll effect
    initNavbarScroll();
    // Scroll animations
    initScrollAnimations();
}

function renderFeatureCards() {
    const features = [
        {
            icon: '⚡',
            title: 'Zero Signup Required',
            desc: 'Start building your resume instantly. No account creation, no email verification — just type and go.'
        },
        {
            icon: '🎨',
            title: '4+ Premium Templates',
            desc: 'From classic professional to modern creative — each template is designed by experts to impress recruiters.'
        },
        {
            icon: '🤖',
            title: 'ATS-Optimized',
            desc: 'Every template passes Applicant Tracking Systems. Your resume will actually reach human recruiters.'
        },
        {
            icon: '👁️',
            title: 'Live Preview',
            desc: 'See your resume update in real-time as you type. No more guessing how it will look.'
        },
        {
            icon: '📄',
            title: 'PDF Download',
            desc: 'Download crisp, perfectly formatted PDFs that look great on screen and in print.'
        },
        {
            icon: '💾',
            title: 'Auto-Save',
            desc: 'Your progress is automatically saved in your browser. Come back anytime to continue editing.'
        }
    ];

    return features.map(f => `
    <div class="feature-card">
      <div class="feature-icon">${f.icon}</div>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    </div>
  `).join('');
}

function renderTemplateCards() {
    const templates = [
        { name: 'Classic', tag: 'Free', tagClass: 'tag-primary' },
        { name: 'Modern', tag: 'Premium', tagClass: '' },
        { name: 'Creative', tag: 'Premium', tagClass: '' },
        { name: 'ATS Clean', tag: 'Premium', tagClass: '' }
    ];

    return templates.map(t => `
    <div class="template-card" onclick="window.location.hash='#editor'">
      <div class="template-preview">
        <div style="padding: 12px; font-family: Inter, sans-serif;">
          ${renderMiniPreview(t.name)}
        </div>
      </div>
      <div class="template-card-info">
        <h4>${t.name}</h4>
        <span class="tag ${t.tagClass}">${t.tag}</span>
      </div>
    </div>
  `).join('');
}

function renderMiniPreview(name) {
    // Simplified mini previews for template cards
    const colors = {
        'Classic': { accent: '#1a1a2e', bg: '#fff' },
        'Modern': { accent: '#6C5CE7', bg: '#1a1a2e' },
        'Creative': { accent: '#6C5CE7', bg: '#fff' },
        'ATS Clean': { accent: '#333', bg: '#fff' }
    };
    const c = colors[name] || colors['Classic'];

    if (name === 'Modern') {
        return `
      <div style="display:grid;grid-template-columns:60px 1fr;gap:0;height:100%;min-height:200px;">
        <div style="background:${c.bg};padding:12px 8px;">
          <div style="width:30px;height:30px;border-radius:50%;background:#6C5CE7;margin:0 auto 8px;"></div>
          <div style="height:4px;background:rgba(255,255,255,0.3);border-radius:2px;margin-bottom:6px;"></div>
          <div style="height:3px;background:rgba(255,255,255,0.2);border-radius:2px;margin-bottom:3px;width:80%;"></div>
          <div style="height:3px;background:rgba(255,255,255,0.2);border-radius:2px;margin-bottom:3px;width:60%;"></div>
          <div style="height:3px;background:rgba(255,255,255,0.15);border-radius:2px;margin-bottom:12px;width:70%;"></div>
          <div style="height:4px;background:rgba(255,255,255,0.3);border-radius:2px;margin-bottom:6px;"></div>
          <div style="height:3px;background:rgba(255,255,255,0.2);border-radius:2px;margin-bottom:3px;width:70%;"></div>
          <div style="height:3px;background:rgba(255,255,255,0.2);border-radius:2px;width:50%;"></div>
        </div>
        <div style="padding:12px;">
          <div style="height:8px;background:#1a1a2e;border-radius:2px;margin-bottom:4px;width:60%;"></div>
          <div style="height:4px;background:#6C5CE7;border-radius:2px;margin-bottom:12px;width:30%;"></div>
          <div style="height:4px;background:#6C5CE7;border-radius:2px;margin-bottom:6px;width:40%;border-bottom:1px solid #6C5CE7;"></div>
          <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:90%;"></div>
          <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:3px;width:80%;"></div>
          <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:12px;width:70%;"></div>
          <div style="height:4px;background:#6C5CE7;border-radius:2px;margin-bottom:6px;width:35%;"></div>
          <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:85%;"></div>
          <div style="height:3px;background:#eee;border-radius:2px;width:75%;"></div>
        </div>
      </div>
    `;
    }

    if (name === 'Creative') {
        return `
      <div style="min-height:200px;">
        <div style="background:linear-gradient(135deg,#6C5CE7,#00B894);padding:12px;border-radius:4px 4px 0 0;margin:-12px -12px 12px;">
          <div style="height:8px;background:rgba(255,255,255,0.9);border-radius:2px;margin-bottom:4px;width:50%;"></div>
          <div style="height:4px;background:rgba(255,255,255,0.5);border-radius:2px;margin-bottom:6px;width:25%;"></div>
          <div style="display:flex;gap:8px;">
            <div style="height:3px;background:rgba(255,255,255,0.4);border-radius:2px;width:20%;"></div>
            <div style="height:3px;background:rgba(255,255,255,0.4);border-radius:2px;width:25%;"></div>
          </div>
        </div>
        <div style="height:4px;background:#6C5CE7;border-radius:2px;margin-bottom:6px;width:35%;"></div>
        <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:95%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:3px;width:85%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:12px;width:75%;"></div>
        <div style="height:4px;background:#6C5CE7;border-radius:2px;margin-bottom:6px;width:30%;"></div>
        <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:90%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;width:70%;"></div>
      </div>
    `;
    }

    // Classic & ATS
    return `
    <div style="text-align:center;min-height:200px;">
      <div style="height:8px;background:${c.accent};border-radius:2px;margin:0 auto 4px;width:45%;"></div>
      <div style="display:flex;justify-content:center;gap:6px;margin-bottom:10px;">
        <div style="height:3px;background:#aaa;border-radius:2px;width:15%;"></div>
        <div style="height:3px;background:#aaa;border-radius:2px;width:20%;"></div>
        <div style="height:3px;background:#aaa;border-radius:2px;width:15%;"></div>
      </div>
      <div style="border-bottom:1.5px solid ${c.accent};margin-bottom:8px;"></div>
      <div style="text-align:left;">
        <div style="height:4px;background:${c.accent};border-radius:2px;margin-bottom:6px;width:35%;"></div>
        <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:95%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:3px;width:85%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:12px;width:75%;"></div>
        <div style="height:4px;background:${c.accent};border-radius:2px;margin-bottom:6px;width:30%;"></div>
        <div style="height:3px;background:#ddd;border-radius:2px;margin-bottom:3px;width:90%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;margin-bottom:3px;width:80%;"></div>
        <div style="height:3px;background:#eee;border-radius:2px;width:70%;"></div>
      </div>
    </div>
  `;
}

function renderPricingCards() {
    return `
    <div class="pricing-card">
      <div class="pricing-tier">Free</div>
      <div class="pricing-amount"><span class="currency">₹</span>0</div>
      <div class="pricing-period">Forever free</div>
      <ul class="pricing-features">
        <li><span class="check">✓</span> 1 Classic template</li>
        <li><span class="check">✓</span> Full form editor</li>
        <li><span class="check">✓</span> Live preview</li>
        <li><span class="check">✓</span> PDF download (with watermark)</li>
        <li><span class="check">✓</span> Auto-save</li>
        <li class="disabled"><span class="check">✗</span> Premium templates</li>
        <li class="disabled"><span class="check">✗</span> No watermark</li>
      </ul>
      <a href="#editor" class="btn btn-secondary" style="width:100%">Start Free</a>
    </div>

    <div class="pricing-card popular">
      <div class="pricing-badge badge">Most Popular</div>
      <div class="pricing-tier">Premium</div>
      <div class="pricing-amount"><span class="currency">₹</span>99</div>
      <div class="pricing-period">One-time payment</div>
      <ul class="pricing-features">
        <li><span class="check">✓</span> All 4+ templates</li>
        <li><span class="check">✓</span> Full form editor</li>
        <li><span class="check">✓</span> Live preview</li>
        <li><span class="check">✓</span> Clean PDF (no watermark)</li>
        <li><span class="check">✓</span> Auto-save</li>
        <li><span class="check">✓</span> Custom colors & fonts</li>
        <li><span class="check">✓</span> Priority support</li>
      </ul>
      <a href="#editor" class="btn btn-primary" style="width:100%">Get Premium</a>
    </div>

    <div class="pricing-card">
      <div class="pricing-tier">Pro</div>
      <div class="pricing-amount"><span class="currency">₹</span>199</div>
      <div class="pricing-period">One-time payment</div>
      <ul class="pricing-features">
        <li><span class="check">✓</span> Everything in Premium</li>
        <li><span class="check">✓</span> AI bullet point writer</li>
        <li><span class="check">✓</span> ATS score checker</li>
        <li><span class="check">✓</span> Cover letter generator</li>
        <li><span class="check">✓</span> Multiple resume versions</li>
        <li><span class="check">✓</span> LinkedIn import</li>
        <li><span class="check">✓</span> Lifetime updates</li>
      </ul>
      <a href="#editor" class="btn btn-secondary" style="width:100%">Get Pro</a>
    </div>
  `;
}

function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function initScrollAnimations() {
    // Trigger animations when elements enter viewport
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    // Observe feature cards and step cards
    setTimeout(() => {
        document.querySelectorAll('.feature-card, .step-card, .template-card, .pricing-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.5s ease';
            observer.observe(el);
        });
    }, 100);
}
