// ============================================
// AI Tools UI — Auto-reflecting on resume data
// ============================================

import { analyzeATS } from './ats-checker.js';
import { enhanceBullet, getActionVerbs } from './bullet-enhancer.js';
import { generateSummary } from './summary-generator.js';
import { generateCoverLetter } from './cover-letter.js';

/**
 * Render the AI toolbar for the editor header
 */
export function renderAIToolbar() {
  return `
    <div class="ai-toolbar">
      <span class="ai-toolbar-label">🤖 AI Tools</span>
      <button class="ai-btn" id="aiAtsBtn">📊 ATS Score</button>
      <button class="ai-btn" id="aiBulletBtn">✨ Enhance Bullets</button>
      <button class="ai-btn" id="aiSummaryBtn">📝 Generate Summary</button>
      <button class="ai-btn" id="aiCoverBtn">💌 Cover Letter</button>
    </div>
  `;
}

/**
 * Initialize all AI tool button listeners
 */
export function initAITools(resumeData, callbacks = {}) {
  document.getElementById('aiAtsBtn')?.addEventListener('click', () => {
    showATSModal(resumeData);
  });

  document.getElementById('aiBulletBtn')?.addEventListener('click', () => {
    showBulletModal(resumeData, callbacks.onBulletApply);
  });

  document.getElementById('aiSummaryBtn')?.addEventListener('click', () => {
    showSummaryModal(resumeData, callbacks.onSummaryApply);
  });

  document.getElementById('aiCoverBtn')?.addEventListener('click', () => {
    showCoverLetterModal(resumeData);
  });
}

// ========================================
// ATS SCORE CHECKER — Auto-analyzes resume
// ========================================
function showATSModal(resumeData) {
  // Auto-analyze resume immediately
  const autoResults = autoAnalyzeResume(resumeData);

  const modal = createModal('📊 ATS Score — Auto Analysis', `
    <p style="font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-2);">
      Your resume has been auto-scanned for ATS compatibility.
    </p>
    <div id="atsAutoResults">
      ${renderATSResultsHTML(autoResults)}
    </div>

    <div style="margin-top: var(--space-6); border-top: 1px solid var(--color-border); padding-top: var(--space-5);">
      <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">🎯 Match Against a Job Description (optional)</h4>
      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-3);">
        Paste a specific job description to see how well your resume matches that role.
      </p>
      <textarea class="input-field" id="atsJobDesc" rows="4" 
        placeholder="Paste a job description here to compare..."
        style="margin-bottom: var(--space-3);"></textarea>
      <button class="btn btn-secondary btn-small" id="atsCompareBtn" style="width: 100%;">
        🔍 Compare with Job Description
      </button>
      <div id="atsCompareResults"></div>
    </div>
  `);

  modal.querySelector('#atsCompareBtn').addEventListener('click', () => {
    const jd = modal.querySelector('#atsJobDesc').value;
    if (jd.trim().length < 20) return;
    const results = analyzeATS(resumeData, jd);
    modal.querySelector('#atsCompareResults').innerHTML = `
      <div style="margin-top: var(--space-4);">
        <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">📋 Job Match Results</h4>
        ${renderATSResultsHTML(results)}
      </div>
    `;
  });
}

function autoAnalyzeResume(resumeData) {
  // Score based on resume completeness and best practices
  let score = 0;
  let maxScore = 0;
  const matched = [];
  const missing = [];
  const suggestions = [];

  // ---- Contact Info (15 pts) ----
  maxScore += 15;
  const contact = resumeData.personal || {};
  if (contact.fullName) { score += 3; matched.push('Full Name'); }
  else missing.push('Full Name');
  if (contact.email) { score += 3; matched.push('Email'); }
  else missing.push('Email');
  if (contact.phone) { score += 3; matched.push('Phone'); }
  else missing.push('Phone');
  if (contact.location) { score += 3; matched.push('Location'); }
  else missing.push('Location');
  if (contact.linkedin) { score += 3; matched.push('LinkedIn'); }
  else missing.push('LinkedIn');

  // ---- Professional Summary (15 pts) ----
  maxScore += 15;
  if (resumeData.summary && resumeData.summary.length > 30) {
    score += 15;
    matched.push('Professional Summary');
    if (resumeData.summary.length < 100) {
      suggestions.push('Make your summary longer (aim for 2-3 sentences with specific keywords).');
    }
  } else {
    missing.push('Professional Summary');
    suggestions.push('Add a Professional Summary — ATS systems scan the top section first.');
  }

  // ---- Work Experience (25 pts) ----
  maxScore += 25;
  const exp = resumeData.experience || [];
  const filledExp = exp.filter(e => e.title || e.company);
  if (filledExp.length > 0) {
    score += 10;
    matched.push('Work Experience');

    // Check for bullet points
    const hasBullets = filledExp.some(e => e.bullets && e.bullets.filter(b => b.trim()).length > 0);
    if (hasBullets) {
      score += 8;
      matched.push('Achievement Bullets');

      // Check for metrics/numbers in bullets
      const allBullets = filledExp.flatMap(e => e.bullets || []).filter(b => b.trim());
      const hasMetrics = allBullets.some(b => /\d+%|\d+\+|₹|\$|increased|reduced|improved|grew/i.test(b));
      if (hasMetrics) {
        score += 7;
        matched.push('Quantified Achievements');
      } else {
        missing.push('Quantified Achievements');
        suggestions.push('Add numbers/metrics to bullet points (e.g., "improved by 40%", "managed team of 8").');
      }
    } else {
      missing.push('Achievement Bullets');
      suggestions.push('Add bullet points to your experience — use action verbs and specific metrics.');
    }
  } else {
    missing.push('Work Experience');
    suggestions.push('Add at least 1-2 work experiences with detailed bullet points.');
  }

  // ---- Education (10 pts) ----
  maxScore += 10;
  const edu = resumeData.education || [];
  const filledEdu = edu.filter(e => e.degree || e.school);
  if (filledEdu.length > 0) {
    score += 10;
    matched.push('Education');
  } else {
    missing.push('Education');
    suggestions.push('Add your educational background.');
  }

  // ---- Skills (20 pts) ----
  maxScore += 20;
  const skills = resumeData.skills || [];
  if (skills.length >= 8) {
    score += 20;
    matched.push('Skills (8+)');
  } else if (skills.length >= 4) {
    score += 12;
    matched.push('Skills');
    suggestions.push(`Add more skills — you have ${skills.length}, aim for 8-15 for better ATS coverage.`);
  } else if (skills.length > 0) {
    score += 5;
    matched.push('Skills (few)');
    suggestions.push(`Only ${skills.length} skills listed — add at least 8 relevant skills.`);
  } else {
    missing.push('Skills');
    suggestions.push('Add skills — this is critical for ATS keyword matching.');
  }

  // ---- Projects (10 pts) ----
  maxScore += 10;
  const projects = resumeData.projects || [];
  const filledProjects = projects.filter(p => p.name);
  if (filledProjects.length > 0) {
    score += 10;
    matched.push('Projects');
  } else {
    missing.push('Projects');
    suggestions.push('Add projects to showcase practical experience.');
  }

  // ---- Extras (5 pts) ----
  maxScore += 5;
  const certs = (resumeData.certifications || []).filter(c => c.name);
  const langs = (resumeData.languages || []).filter(l => l.name);
  if (certs.length > 0) { score += 2; matched.push('Certifications'); }
  if (langs.length > 0) { score += 2; matched.push('Languages'); }
  const awards = (resumeData.awards || []).filter(a => a.title);
  if (awards.length > 0) { score += 1; matched.push('Awards'); }

  // Final score
  const finalScore = Math.round((score / maxScore) * 100);

  // Overall suggestion
  if (finalScore >= 80) {
    suggestions.unshift('🎯 Excellent! Your resume is well-optimized for ATS systems.');
  } else if (finalScore >= 60) {
    suggestions.unshift('👍 Good foundation, but fill in the missing sections for a stronger score.');
  } else if (finalScore >= 40) {
    suggestions.unshift('⚠️ Your resume needs more content. Fill in the red sections below.');
  } else {
    suggestions.unshift('❌ Your resume is too sparse. ATS systems may reject it — add more content.');
  }

  return {
    score: finalScore,
    matched,
    missing,
    suggestions,
    totalJDKeywords: matched.length + missing.length
  };
}

function renderATSResultsHTML(results) {
  const scoreClass = results.score >= 70 ? 'high' : results.score >= 40 ? 'medium' : 'low';
  const circumference = 2 * Math.PI * 50;
  const offset = circumference - (results.score / 100) * circumference;

  return `
    <div class="ats-score-ring">
      <div class="score-circle">
        <svg viewBox="0 0 120 120">
          <circle class="bg" cx="60" cy="60" r="50" />
          <circle class="progress progress-${scoreClass}" cx="60" cy="60" r="50"
            stroke-dasharray="${circumference}" 
            stroke-dashoffset="${offset}" />
        </svg>
        <div class="score-text">
          <span class="score-number score-${scoreClass}">${results.score}%</span>
          <span class="score-label">ATS Score</span>
        </div>
      </div>
      <div class="score-details">
        <div class="score-stat">
          <span class="score-stat-count" style="color: var(--color-accent);">${results.matched.length}</span>
          <span>Sections found</span>
        </div>
        <div class="score-stat">
          <span class="score-stat-count" style="color: #ff6b6b;">${results.missing.length}</span>
          <span>Sections missing</span>
        </div>
      </div>
    </div>

    <div class="ats-keywords">
      ${results.matched.length > 0 ? `
        <div class="keyword-section">
          <h4>✅ Found in Your Resume</h4>
          <div class="keyword-tags">
            ${results.matched.map(k => `<span class="keyword-tag matched">${k}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      ${results.missing.length > 0 ? `
        <div class="keyword-section">
          <h4>❌ Missing — Add These</h4>
          <div class="keyword-tags">
            ${results.missing.map(k => `<span class="keyword-tag missing">${k}</span>`).join('')}
          </div>
        </div>
      ` : ''}
    </div>

    ${results.suggestions.length > 0 ? `
      <div style="margin-top: var(--space-4);">
        <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">💡 Recommendations</h4>
        <ul style="font-size: var(--text-xs); color: var(--color-text-secondary); display: flex; flex-direction: column; gap: var(--space-2); padding-left: var(--space-4);">
          ${results.suggestions.map(s => `<li>${s}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
  `;
}

// ========================================
// BULLET POINT ENHANCER — Auto-reads experience
// ========================================
function showBulletModal(resumeData, onApply) {
  const experience = resumeData.experience || [];
  const roleTitle = resumeData.personal?.title || experience[0]?.title || '';

  // Auto-extract existing bullets from experience
  const existingBullets = [];
  experience.forEach((exp, expIdx) => {
    (exp.bullets || []).forEach((bullet, bulletIdx) => {
      if (bullet.trim()) {
        existingBullets.push({ text: bullet.trim(), expIdx, bulletIdx, title: exp.title || `Position ${expIdx + 1}` });
      }
    });
  });

  const modal = createModal('✨ Bullet Point Enhancer', `
    <p style="font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
      ${existingBullets.length > 0
      ? 'Click any bullet from your resume to get enhanced versions, or type a new one below.'
      : 'Type a bullet point below to get 3 impact-driven versions.'
    }
    </p>

    ${existingBullets.length > 0 ? `
      <div style="margin-bottom: var(--space-5);">
        <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">📋 Your Current Bullets (click to enhance)</h4>
        <div class="ai-suggestions">
          ${existingBullets.map((b, i) => `
            <div class="ai-suggestion-item existing-bullet" data-index="${i}" 
                 style="padding: var(--space-3); font-size: var(--text-xs);">
              <div style="color: var(--color-text-muted); font-size: 10px; margin-bottom: 2px;">${b.title}</div>
              <div>• ${b.text}</div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div style="display: flex; gap: var(--space-3); margin-bottom: var(--space-4);">
      <input type="text" class="input-field" id="bulletInput" style="flex:1;"
        placeholder="Type a weak bullet e.g. managed team, built website...">
      <button class="btn btn-primary" id="bulletEnhanceBtn">Enhance</button>
    </div>
    <div id="bulletResults"></div>

    <div style="margin-top: var(--space-5); border-top: 1px solid var(--color-border); padding-top: var(--space-4);">
      <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">🎯 Power Action Verbs</h4>
      <div class="action-verbs-grid">
        ${Object.entries(getActionVerbs()).map(([category, verbs]) => `
          <div class="verb-category">
            <h5>${category}</h5>
            <ul>${verbs.map(v => `<li data-verb="${v}">${v}</li>`).join('')}</ul>
          </div>
        `).join('')}
      </div>
    </div>
  `);

  const input = modal.querySelector('#bulletInput');

  // Enhance button
  modal.querySelector('#bulletEnhanceBtn').addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) return;
    const suggestions = enhanceBullet(text, roleTitle);
    renderBulletSuggestions(modal.querySelector('#bulletResults'), suggestions);
  });

  // Enter key
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') modal.querySelector('#bulletEnhanceBtn').click();
  });

  // Click existing bullet to enhance it
  modal.querySelectorAll('.existing-bullet').forEach(item => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.index);
      const bullet = existingBullets[idx];
      input.value = bullet.text;
      const suggestions = enhanceBullet(bullet.text, roleTitle);
      renderBulletSuggestions(modal.querySelector('#bulletResults'), suggestions);
    });
  });

  // Click action verb to pre-fill
  modal.querySelectorAll('.verb-category li').forEach(li => {
    li.addEventListener('click', () => {
      input.value = li.dataset.verb.toLowerCase() + ' ';
      input.focus();
    });
  });
}

function renderBulletSuggestions(container, suggestions) {
  if (suggestions.length === 0) {
    container.innerHTML = `
      <p style="font-size: var(--text-sm); color: var(--color-text-muted); padding: var(--space-4); text-align: center;">
        Try a more specific phrase, e.g. "managed team", "built website", "analyzed data"
      </p>
    `;
    return;
  }

  container.innerHTML = `
    <h4 style="font-size: var(--text-sm); margin-bottom: var(--space-3);">✨ Enhanced Versions</h4>
    <div class="ai-suggestions">
      ${suggestions.map((s, i) => `
        <div class="ai-suggestion-item" data-index="${i}">
          <div>• ${s}</div>
          <span class="use-btn">📋 Click to copy</span>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('.ai-suggestion-item').forEach(item => {
    item.addEventListener('click', () => {
      const text = item.querySelector('div').textContent.replace('• ', '').trim();
      navigator.clipboard?.writeText(text);
      item.querySelector('.use-btn').textContent = '✅ Copied!';
      setTimeout(() => {
        item.querySelector('.use-btn').textContent = '📋 Click to copy';
      }, 2000);
    });
  });
}

// ========================================
// SUMMARY GENERATOR — Auto-generates from resume
// ========================================
function showSummaryModal(resumeData, onApply) {
  const summaries = generateSummary(resumeData);

  const modal = createModal('📝 AI Summary Generator', `
    <p style="font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
      Generated from your resume data. Click one to apply it directly.
    </p>
    ${resumeData.summary ? `
      <div style="margin-bottom: var(--space-4); padding: var(--space-3); background: var(--color-bg-elevated); border-radius: var(--radius-md); border: 1px solid var(--color-border);">
        <div style="font-size: 10px; color: var(--color-text-muted); margin-bottom: 4px;">📌 Current Summary</div>
        <div style="font-size: var(--text-xs); color: var(--color-text-secondary);">${resumeData.summary}</div>
      </div>
    ` : ''}
    <div class="ai-suggestions">
      ${summaries.map((s, i) => `
        <div class="ai-suggestion-item summary-option" data-index="${i}">
          <div style="font-size: 10px; color: var(--color-primary-light); margin-bottom: 4px;">Style ${i + 1}: ${['Results-Driven', 'Detail-Oriented', 'Dynamic'][i]}</div>
          <div style="font-size: var(--text-sm); line-height: 1.6;">${s}</div>
          <span class="use-btn">✅ Apply this summary</span>
        </div>
      `).join('')}
    </div>
  `);

  modal.querySelectorAll('.summary-option').forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      const summary = summaries[index];

      if (onApply) onApply(summary);

      modal.querySelectorAll('.summary-option').forEach(el => el.classList.remove('selected'));
      item.classList.add('selected');
      item.querySelector('.use-btn').textContent = '✅ Applied!';

      setTimeout(() => {
        modal.closest('.ai-modal-overlay')?.remove();
      }, 800);
    });
  });
}

// ========================================
// COVER LETTER — Auto-fills from resume
// ========================================
function showCoverLetterModal(resumeData) {
  // Pre-fill role from resume title
  const defaultRole = resumeData.personal?.title ||
    resumeData.experience?.[0]?.title || '';

  const modal = createModal('💌 Cover Letter Generator', `
    <p style="font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
      Your resume data is auto-filled. Just add the company name and we'll generate a tailored cover letter.
    </p>
    <div class="form-row" style="margin-bottom: var(--space-4);">
      <div class="input-group">
        <label>Company Name *</label>
        <input type="text" class="input-field" id="clCompany" placeholder="e.g. Google India">
      </div>
      <div class="input-group">
        <label>Role/Position</label>
        <input type="text" class="input-field" id="clRole" placeholder="e.g. Senior Developer" value="${defaultRole}">
      </div>
    </div>
    <div class="input-group" style="margin-bottom: var(--space-4);">
      <label>Job Description (optional — improves keyword matching)</label>
      <textarea class="input-field" id="clJobDesc" rows="3"
        placeholder="Paste the job description for better keyword matching..."></textarea>
    </div>
    <button class="btn btn-primary" id="clGenerateBtn" style="width: 100%; margin-bottom: var(--space-4);">
      ✨ Generate Cover Letter
    </button>
    <div id="clOutput"></div>
  `);

  modal.querySelector('#clGenerateBtn').addEventListener('click', () => {
    const company = modal.querySelector('#clCompany').value || '[Company Name]';
    const role = modal.querySelector('#clRole').value;
    const jd = modal.querySelector('#clJobDesc').value;

    const letter = generateCoverLetter(resumeData, {
      companyName: company,
      roleName: role,
      jobDescription: jd
    });

    const outputEl = modal.querySelector('#clOutput');
    outputEl.innerHTML = `
      <div class="cover-letter-output">${escapeHtml(letter)}</div>
      <div style="display: flex; gap: var(--space-3); margin-top: var(--space-4);">
        <button class="btn btn-primary btn-small" id="clCopyBtn" style="flex:1;">📋 Copy to Clipboard</button>
        <button class="btn btn-secondary btn-small" id="clDownloadBtn" style="flex:1;">📄 Download as Text</button>
      </div>
    `;

    outputEl.querySelector('#clCopyBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(letter);
      outputEl.querySelector('#clCopyBtn').textContent = '✅ Copied!';
      setTimeout(() => {
        outputEl.querySelector('#clCopyBtn').textContent = '📋 Copy to Clipboard';
      }, 2000);
    });

    outputEl.querySelector('#clDownloadBtn').addEventListener('click', () => {
      const blob = new Blob([letter], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Cover_Letter_${company.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });
}

// ========================================
// UTILITY — Modal builder
// ========================================
function createModal(title, bodyHTML) {
  document.querySelectorAll('.ai-modal-overlay').forEach(el => el.remove());

  const overlay = document.createElement('div');
  overlay.className = 'ai-modal-overlay';
  overlay.innerHTML = `
    <div class="ai-modal">
      <div class="ai-modal-header">
        <h3>${title}</h3>
        <button class="ai-modal-close" id="aiModalClose">✕</button>
      </div>
      <div class="ai-modal-body">
        ${bodyHTML}
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector('#aiModalClose').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
  document.addEventListener('keydown', function escClose(e) {
    if (e.key === 'Escape') {
      overlay.remove();
      document.removeEventListener('keydown', escClose);
    }
  });

  return overlay;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}
