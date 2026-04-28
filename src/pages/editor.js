// ============================================
// Editor Page — Form Wizard + Live Preview
// ============================================

import { TEMPLATES } from '../templates/resume-templates.js';
import { exportToPDF } from '../services/pdf-export.js';
import { saveData, loadData, isPremium, getDefaultData } from '../services/storage.js';
import { initiatePayment, getTierConfig } from '../services/payment.js';
import { renderAIToolbar, initAITools } from '../services/ai-tools-ui.js';

let resumeData = loadData();
let currentStep = 0;
let autoSaveTimer = null;

const STEPS = [
  { id: 'personal', label: 'Personal', icon: '👤' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'skills', label: 'Skills', icon: '⚡' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'extras', label: 'Extras', icon: '🏆' },
  { id: 'summary', label: 'Summary', icon: '📝' }
];

export function renderEditor(container) {
  // Reload data from storage
  resumeData = loadData();

  container.innerHTML = `
    <div class="editor-page">
      <!-- Form Panel -->
      <div class="editor-form-panel" id="formPanel">
        <div class="editor-header">
          <a href="#home" class="logo">
            <div class="logo-icon">R</div>
            ResumeKraft
          </a>
          <div class="editor-actions">
            <button class="btn btn-small btn-secondary" id="clearBtn" title="Clear all data">🗑️ Clear</button>
            <button class="btn btn-small btn-primary" id="downloadBtn">📄 Download PDF</button>
          </div>
        </div>

        <!-- AI Toolbar -->
        ${renderAIToolbar()}

        <!-- Stepper -->
        <div class="form-stepper" id="stepper">
          ${renderStepper()}
        </div>

        <!-- Form Steps -->
        <div id="formSteps">
          ${renderAllSteps()}
        </div>

        <!-- Navigation -->
        <div class="form-nav">
          <button class="btn btn-secondary" id="prevBtn" style="visibility: hidden;">← Back</button>
          <div style="display: flex; gap: var(--space-3);">
            <button class="btn btn-primary" id="nextBtn">Next →</button>
          </div>
        </div>
      </div>

      <!-- Preview Panel -->
      <div class="editor-preview-panel" id="previewPanel">
        <div class="preview-toolbar">
          <div class="preview-toolbar-left">
            <span class="preview-toolbar-title">Preview</span>
          </div>
          <div class="template-selector" id="templateSelector">
            ${Object.entries(TEMPLATES).map(([key, t]) => `
              <button class="template-btn ${key === resumeData.selectedTemplate ? 'active' : ''}" 
                      data-template="${key}">
                ${t.name}${!t.free ? ' <span class="lock-icon">🔒</span>' : ''}
              </button>
            `).join('')}
          </div>
          <button class="btn btn-small btn-secondary" id="closeMobilePreview" style="display:none;">✕</button>
        </div>
        <div class="preview-container">
          <div class="preview-resume" id="resumePreview">
            <!-- Resume renders here -->
          </div>
        </div>
      </div>

      <!-- Mobile Preview Toggle -->
      <button class="mobile-preview-toggle btn btn-primary" id="mobilePreviewBtn">
        👁️ Preview
      </button>

      <!-- Toast -->
      <div class="toast toast-success" id="toast">
        <span>✓</span> <span id="toastMessage">Saved!</span>
      </div>
    </div>
  `;

  // Initialize
  initFormListeners();
  initTemplateSelector();
  initNavigationButtons();
  initDownloadButton();
  initClearButton();
  initMobilePreview();
  initAITools(resumeData, {
    onSummaryApply: (summary) => {
      resumeData.summary = summary;
      saveData(resumeData);
      updatePreview();
      const textarea = document.querySelector('#summary');
      if (textarea) textarea.value = summary;
      showToast('Summary applied! ✨');
    }
  });
  updatePreview();
  showStep(currentStep);
}

// ---- STEPPER ----
function renderStepper() {
  return STEPS.map((step, i) => `
    ${i > 0 ? '<div class="stepper-line"></div>' : ''}
    <div class="stepper-step ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'completed' : ''}" 
         data-step="${i}">
      <div class="stepper-dot">${i < currentStep ? '✓' : i + 1}</div>
      <span class="stepper-label">${step.label}</span>
    </div>
  `).join('');
}

// ---- FORM STEPS ----
function renderAllSteps() {
  return `
    ${renderPersonalStep()}
    ${renderExperienceStep()}
    ${renderEducationStep()}
    ${renderSkillsStep()}
    ${renderProjectsStep()}
    ${renderExtrasStep()}
    ${renderSummaryStep()}
  `;
}

function renderPersonalStep() {
  const p = resumeData.personal;
  return `
    <div class="form-step ${currentStep === 0 ? 'active' : ''}" data-step="0">
      <h2 class="form-step-title">Personal Information</h2>
      <p class="form-step-subtitle">Let's start with your basic details</p>
      
      <div class="form-section">
        <div class="form-row">
          <div class="input-group">
            <label for="fullName">Full Name *</label>
            <input type="text" class="input-field" id="fullName" name="personal.fullName" 
                   placeholder="e.g. Rahul Sharma" value="${val(p.fullName)}">
          </div>
          <div class="input-group">
            <label for="title">Professional Title</label>
            <input type="text" class="input-field" id="title" name="personal.title" 
                   placeholder="e.g. Software Engineer" value="${val(p.title)}">
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-row">
          <div class="input-group">
            <label for="email">Email *</label>
            <input type="email" class="input-field" id="email" name="personal.email" 
                   placeholder="rahul@email.com" value="${val(p.email)}">
          </div>
          <div class="input-group">
            <label for="phone">Phone</label>
            <input type="tel" class="input-field" id="phone" name="personal.phone" 
                   placeholder="+91 98765 43210" value="${val(p.phone)}">
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-row">
          <div class="input-group">
            <label for="linkedin">LinkedIn</label>
            <input type="text" class="input-field" id="linkedin" name="personal.linkedin" 
                   placeholder="linkedin.com/in/rahul" value="${val(p.linkedin)}">
          </div>
          <div class="input-group">
            <label for="website">Website / Portfolio</label>
            <input type="text" class="input-field" id="website" name="personal.website" 
                   placeholder="rahul.dev" value="${val(p.website)}">
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="form-row" style="align-items:flex-start;">
          <div class="input-group">
            <label for="location">Location</label>
            <input type="text" class="input-field" id="location" name="personal.location" 
                   placeholder="Mumbai, India" value="${val(p.location)}">
          </div>
          <div class="input-group">
            <label>Photo (for Modern template)</label>
            <div style="display:flex;align-items:center;gap:var(--space-3);">
              <div id="photoPreview" style="width:64px;height:64px;border-radius:50%;background:var(--color-bg-elevated);border:2px dashed var(--color-border);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;">
                ${p.photo ? `<img src="${p.photo}" style="width:100%;height:100%;object-fit:cover;">` : '<span style="font-size:24px;opacity:0.3;">📷</span>'}
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;">
                <label class="btn btn-secondary btn-small" style="cursor:pointer;margin:0;font-size:11px;">
                  📷 Upload Photo
                  <input type="file" id="photoUpload" accept="image/*" style="display:none;">
                </label>
                ${p.photo ? '<button class="btn btn-secondary btn-small" id="removePhoto" style="font-size:11px;">✕ Remove</button>' : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function val(v) {
  return v || '';
}

function renderExperienceStep() {
  return `
    <div class="form-step ${currentStep === 1 ? 'active' : ''}" data-step="1">
      <h2 class="form-step-title">Work Experience</h2>
      <p class="form-step-subtitle">Add your professional experience (most recent first)</p>
      
      <div class="entry-group" id="experienceEntries">
        ${resumeData.experience.map((exp, i) => renderExperienceEntry(exp, i)).join('')}
      </div>

      <button class="add-entry-btn" id="addExperience">
        + Add Another Position
      </button>
    </div>
  `;
}

function renderExperienceEntry(exp, index) {
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Position ${index + 1}</span>
        ${index > 0 ? `<button class="entry-remove-btn" data-type="experience" data-index="${index}">✕</button>` : ''}
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Job Title *</label>
          <input type="text" class="input-field" name="exp-title-${index}" 
                 placeholder="e.g. Senior Developer" value="${val(exp.title)}">
        </div>
        <div class="input-group">
          <label>Company *</label>
          <input type="text" class="input-field" name="exp-company-${index}" 
                 placeholder="e.g. TCS" value="${val(exp.company)}">
        </div>
      </div>
      <div class="form-row" style="margin-top: var(--space-4);">
        <div class="input-group">
          <label>Start Date</label>
          <input type="text" class="input-field" name="exp-start-${index}" 
                 placeholder="e.g. Jan 2022" value="${val(exp.startDate)}">
        </div>
        <div class="input-group">
          <label>End Date</label>
          <input type="text" class="input-field" name="exp-end-${index}" 
                 placeholder="e.g. Present" value="${val(exp.endDate)}">
        </div>
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Location</label>
        <input type="text" class="input-field" name="exp-location-${index}" 
               placeholder="e.g. Mumbai, India" value="${val(exp.location)}">
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Key Achievements / Responsibilities (one per line)</label>
        <textarea class="input-field" name="exp-bullets-${index}" rows="4"
                  placeholder="• Led a team of 5 developers to deliver the project 2 weeks early&#10;• Reduced API response time by 40% through caching optimization&#10;• Built CI/CD pipeline reducing deployment time from 2 hours to 15 minutes">${(exp.bullets || []).join('\n')}</textarea>
      </div>
    </div>
  `;
}

function renderEducationStep() {
  return `
    <div class="form-step ${currentStep === 2 ? 'active' : ''}" data-step="2">
      <h2 class="form-step-title">Education</h2>
      <p class="form-step-subtitle">Add your educational background</p>

      <div class="entry-group" id="educationEntries">
        ${resumeData.education.map((edu, i) => renderEducationEntry(edu, i)).join('')}
      </div>

      <button class="add-entry-btn" id="addEducation">
        + Add Another Education
      </button>
    </div>
  `;
}

function renderEducationEntry(edu, index) {
  const eduType = edu.type || 'university';
  const isSchool = eduType === 'school';
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Education ${index + 1}</span>
        ${index > 0 ? `<button class="entry-remove-btn" data-type="education" data-index="${index}">✕</button>` : ''}
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Type</label>
          <select class="input-field" name="edu-type-${index}" style="cursor:pointer;">
            <option value="university" ${eduType === 'university' ? 'selected' : ''}>🎓 University / College</option>
            <option value="school" ${eduType === 'school' ? 'selected' : ''}>🏫 School</option>
          </select>
        </div>
        <div class="input-group">
          <label>${isSchool ? 'Class / Standard *' : 'Degree / Certificate *'}</label>
          <input type="text" class="input-field" name="edu-degree-${index}" 
                 placeholder="${isSchool ? 'e.g. 12th (CBSE) or 10th (ICSE)' : 'e.g. B.Tech Computer Science'}" value="${val(edu.degree)}">
        </div>
      </div>
      <div class="form-row" style="margin-top: var(--space-4);">
        <div class="input-group">
          <label>${isSchool ? 'School Name *' : 'University / College *'}</label>
          <input type="text" class="input-field" name="edu-school-${index}" 
                 placeholder="${isSchool ? 'e.g. DPS, New Delhi' : 'e.g. IIT Delhi'}" value="${val(edu.school)}">
        </div>
        <div class="input-group">
          <label>Year</label>
          <input type="text" class="input-field" name="edu-year-${index}" 
                 placeholder="e.g. 2020 or 2018 - 2022" value="${val(edu.year)}">
        </div>
      </div>
      <div class="form-row" style="margin-top: var(--space-4);">
        <div class="input-group">
          <label>${isSchool ? 'Percentage (optional)' : 'GPA (optional)'}</label>
          <input type="text" class="input-field" name="edu-gpa-${index}" 
                 placeholder="${isSchool ? 'e.g. 95% or 92.5%' : 'e.g. 8.5/10 or 9.0 CGPA'}" value="${val(edu.gpa)}">
        </div>
      </div>
    </div>
  `;
}

function renderSkillsStep() {
  return `
    <div class="form-step ${currentStep === 3 ? 'active' : ''}" data-step="3">
      <h2 class="form-step-title">Skills</h2>
      <p class="form-step-subtitle">Type a skill and press Enter to add it</p>

      <div class="input-group">
        <label>Your Skills</label>
        <div class="skills-input-wrapper" id="skillsWrapper">
          ${(resumeData.skills || []).map(s => `
            <span class="skill-tag">${s}<span class="skill-tag-remove" data-skill="${s}">✕</span></span>
          `).join('')}
          <input type="text" class="skill-input" id="skillInput" 
                 placeholder="e.g. JavaScript, React, Python...">
        </div>
      </div>

      <div style="margin-top: var(--space-4);">
        <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-3);">
          💡 Suggested skills (click to add):
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2);" id="suggestedSkills">
          ${getSuggestedSkills().map(s => `
            <button class="tag suggested-skill" data-skill="${s}" style="cursor:pointer;">${s}</button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function getSuggestedSkills() {
  return [
    'JavaScript', 'Python', 'React', 'Node.js', 'HTML/CSS', 'SQL',
    'Git', 'TypeScript', 'Java', 'Communication', 'Leadership',
    'Problem Solving', 'Teamwork', 'Project Management', 'Data Analysis',
    'Excel', 'Public Speaking', 'Figma', 'AWS', 'Docker'
  ];
}

function renderProjectsStep() {
  return `
    <div class="form-step ${currentStep === 4 ? 'active' : ''}" data-step="4">
      <h2 class="form-step-title">Projects</h2>
      <p class="form-step-subtitle">Showcase your best work — personal, open source, or freelance</p>

      <div class="entry-group" id="projectEntries">
        ${(resumeData.projects || []).map((proj, i) => renderProjectEntry(proj, i)).join('')}
      </div>

      <button class="add-entry-btn" id="addProject">
        + Add Another Project
      </button>
    </div>
  `;
}

function renderProjectEntry(proj, index) {
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Project ${index + 1}</span>
        ${index > 0 ? `<button class="entry-remove-btn" data-type="projects" data-index="${index}">✕</button>` : ''}
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Project Name *</label>
          <input type="text" class="input-field" name="proj-name-${index}" 
                 placeholder="e.g. E-commerce Platform" value="${val(proj.name)}">
        </div>
        <div class="input-group">
          <label>Link (optional)</label>
          <input type="text" class="input-field" name="proj-link-${index}" 
                 placeholder="e.g. github.com/user/project" value="${val(proj.link)}">
        </div>
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Technologies Used</label>
        <input type="text" class="input-field" name="proj-technologies-${index}" 
               placeholder="e.g. React, Node.js, MongoDB" value="${val(proj.technologies)}">
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Description</label>
        <textarea class="input-field" name="proj-description-${index}" rows="3"
                  placeholder="Built a full-stack e-commerce platform with user auth, payment integration, and admin dashboard. Handles 500+ daily active users.">${val(proj.description)}</textarea>
      </div>
    </div>
  `;
}

function renderExtrasStep() {
  return `
    <div class="form-step ${currentStep === 5 ? 'active' : ''}" data-step="5">
      <h2 class="form-step-title">Extra Sections</h2>
      <p class="form-step-subtitle">Add certifications, languages, and awards to stand out</p>

      <!-- Certifications -->
      <div style="margin-bottom: var(--space-8);">
        <h3 style="font-size: var(--text-lg); margin-bottom: var(--space-4); display: flex; align-items: center; gap: var(--space-2);">📜 Certifications</h3>
        <div class="entry-group" id="certEntries">
          ${(resumeData.certifications || []).map((c, i) => renderCertEntry(c, i)).join('')}
        </div>
        <button class="add-entry-btn" id="addCert">
          + Add Certification
        </button>
      </div>

      <!-- Languages -->
      <div style="margin-bottom: var(--space-8);">
        <h3 style="font-size: var(--text-lg); margin-bottom: var(--space-4); display: flex; align-items: center; gap: var(--space-2);">🌍 Languages</h3>
        <div class="entry-group" id="langEntries">
          ${(resumeData.languages || []).map((l, i) => renderLangEntry(l, i)).join('')}
        </div>
        <button class="add-entry-btn" id="addLang">
          + Add Language
        </button>
      </div>

      <!-- Awards -->
      <div>
        <h3 style="font-size: var(--text-lg); margin-bottom: var(--space-4); display: flex; align-items: center; gap: var(--space-2);">🏆 Awards & Achievements</h3>
        <div class="entry-group" id="awardEntries">
          ${(resumeData.awards || []).map((a, i) => renderAwardEntry(a, i)).join('')}
        </div>
        <button class="add-entry-btn" id="addAward">
          + Add Award
        </button>
      </div>
    </div>
  `;
}

function renderCertEntry(cert, index) {
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Certification ${index + 1}</span>
        <button class="entry-remove-btn" data-type="certifications" data-index="${index}">✕</button>
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Certification Name *</label>
          <input type="text" class="input-field" name="cert-name-${index}" 
                 placeholder="e.g. AWS Solutions Architect" value="${val(cert.name)}">
        </div>
        <div class="input-group">
          <label>Issuing Organization</label>
          <input type="text" class="input-field" name="cert-issuer-${index}" 
                 placeholder="e.g. Amazon Web Services" value="${val(cert.issuer)}">
        </div>
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Date</label>
        <input type="text" class="input-field" name="cert-date-${index}" 
               placeholder="e.g. March 2024" value="${val(cert.date)}">
      </div>
    </div>
  `;
}

function renderLangEntry(lang, index) {
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Language ${index + 1}</span>
        <button class="entry-remove-btn" data-type="languages" data-index="${index}">✕</button>
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Language *</label>
          <input type="text" class="input-field" name="lang-name-${index}" 
                 placeholder="e.g. English" value="${val(lang.name)}">
        </div>
        <div class="input-group">
          <label>Proficiency</label>
          <select class="input-field" name="lang-proficiency-${index}" style="cursor:pointer;">
            <option value="" ${!lang.proficiency ? 'selected' : ''}>Select level</option>
            <option value="Native" ${lang.proficiency === 'Native' ? 'selected' : ''}>Native</option>
            <option value="Fluent" ${lang.proficiency === 'Fluent' ? 'selected' : ''}>Fluent</option>
            <option value="Advanced" ${lang.proficiency === 'Advanced' ? 'selected' : ''}>Advanced</option>
            <option value="Intermediate" ${lang.proficiency === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
            <option value="Basic" ${lang.proficiency === 'Basic' ? 'selected' : ''}>Basic</option>
          </select>
        </div>
      </div>
    </div>
  `;
}

function renderAwardEntry(award, index) {
  return `
    <div class="entry-item" data-index="${index}">
      <div class="entry-item-header">
        <span class="entry-item-title">Award ${index + 1}</span>
        <button class="entry-remove-btn" data-type="awards" data-index="${index}">✕</button>
      </div>
      <div class="form-row">
        <div class="input-group">
          <label>Award Title *</label>
          <input type="text" class="input-field" name="award-title-${index}" 
                 placeholder="e.g. Employee of the Year" value="${val(award.title)}">
        </div>
        <div class="input-group">
          <label>Issuer / Organization</label>
          <input type="text" class="input-field" name="award-issuer-${index}" 
                 placeholder="e.g. Google" value="${val(award.issuer)}">
        </div>
      </div>
      <div class="input-group" style="margin-top: var(--space-4);">
        <label>Date</label>
        <input type="text" class="input-field" name="award-date-${index}" 
               placeholder="e.g. 2024" value="${val(award.date)}">
      </div>
    </div>
  `;
}

function renderSummaryStep() {
  return `
    <div class="form-step ${currentStep === 6 ? 'active' : ''}" data-step="6">
      <h2 class="form-step-title">Professional Summary</h2>
      <p class="form-step-subtitle">Write a brief 2-3 sentence summary of your professional profile</p>

      <div class="input-group">
        <label for="summary">Summary</label>
        <textarea class="input-field" id="summary" name="summary" rows="6"
                  placeholder="Results-driven software engineer with 5+ years of experience building scalable web applications. Proven track record of leading cross-functional teams and delivering products that serve 1M+ users. Passionate about clean code, performance optimization, and mentoring junior developers.">${val(resumeData.summary)}</textarea>
      </div>

      <div style="margin-top: var(--space-4); padding: var(--space-4); background: var(--color-bg-elevated); border-radius: var(--radius-md); border: 1px solid var(--color-border);">
        <p style="font-size: var(--text-sm); font-weight: var(--font-semibold); margin-bottom: var(--space-2);">
          💡 Tips for a great summary:
        </p>
        <ul style="font-size: var(--text-xs); color: var(--color-text-secondary); list-style: disc; padding-left: var(--space-5); display: flex; flex-direction: column; gap: var(--space-1);">
          <li>Keep it 2-4 sentences max</li>
          <li>Lead with your years of experience and main expertise</li>
          <li>Include a measurable achievement (e.g., "improved performance by 40%")</li>
          <li>Mention your key specialization or unique value proposition</li>
          <li>Match keywords from the job description you're targeting</li>
        </ul>
      </div>
    </div>
  `;
}

// ---- EVENT LISTENERS ----
function initFormListeners() {
  const formPanel = document.getElementById('formPanel');
  if (!formPanel) return;

  formPanel.addEventListener('input', handleFormChange);
  formPanel.addEventListener('change', handleFormChange);

  function handleFormChange(e) {
    const el = e.target;
    const name = el.name;
    if (!name) return;

    // Parse field name and update data
    if (name.startsWith('personal.')) {
      const field = name.split('.')[1];
      resumeData.personal[field] = el.value;
    } else if (name === 'summary') {
      resumeData.summary = el.value;
    } else if (name.startsWith('exp-')) {
      updateExperienceField(name, el.value);
    } else if (name.startsWith('edu-')) {
      updateEducationField(name, el.value);
    } else if (name.startsWith('proj-')) {
      updateProjectField(name, el.value);
    } else if (name.startsWith('cert-')) {
      updateCertField(name, el.value);
    } else if (name.startsWith('lang-')) {
      updateLangField(name, el.value);
    } else if (name.startsWith('award-')) {
      updateAwardField(name, el.value);
    }

    // Debounced auto-save + preview update
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      saveData(resumeData);
      updatePreview();
      showToast('Auto-saved!');
    }, 500);
  }

  // Add experience button
  const addExpBtn = document.getElementById('addExperience');
  if (addExpBtn) {
    addExpBtn.addEventListener('click', () => {
      resumeData.experience.push({
        id: Date.now(),
        title: '', company: '', location: '',
        startDate: '', endDate: '', current: false,
        bullets: ['']
      });
      refreshStep(1);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Add education button
  const addEduBtn = document.getElementById('addEducation');
  if (addEduBtn) {
    addEduBtn.addEventListener('click', () => {
      resumeData.education.push({
        id: Date.now(),
        type: 'university',
        degree: '', school: '', location: '',
        year: '', gpa: ''
      });
      refreshStep(2);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Add project button
  const addProjBtn = document.getElementById('addProject');
  if (addProjBtn) {
    addProjBtn.addEventListener('click', () => {
      if (!resumeData.projects) resumeData.projects = [];
      resumeData.projects.push({
        id: Date.now(), name: '', description: '',
        technologies: '', link: ''
      });
      refreshStep(4);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Add cert button
  const addCertBtn = document.getElementById('addCert');
  if (addCertBtn) {
    addCertBtn.addEventListener('click', () => {
      if (!resumeData.certifications) resumeData.certifications = [];
      resumeData.certifications.push({ id: Date.now(), name: '', issuer: '', date: '' });
      refreshStep(5);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Add language button
  const addLangBtn = document.getElementById('addLang');
  if (addLangBtn) {
    addLangBtn.addEventListener('click', () => {
      if (!resumeData.languages) resumeData.languages = [];
      resumeData.languages.push({ id: Date.now(), name: '', proficiency: '' });
      refreshStep(5);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Add award button
  const addAwardBtn = document.getElementById('addAward');
  if (addAwardBtn) {
    addAwardBtn.addEventListener('click', () => {
      if (!resumeData.awards) resumeData.awards = [];
      resumeData.awards.push({ id: Date.now(), title: '', issuer: '', date: '' });
      refreshStep(5);
      saveData(resumeData);
      updatePreview();
    });
  }

  // Remove buttons
  formPanel.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.entry-remove-btn');
    if (removeBtn) {
      const type = removeBtn.dataset.type;
      const index = parseInt(removeBtn.dataset.index);
      if (type === 'experience') {
        resumeData.experience.splice(index, 1);
        refreshStep(1);
      } else if (type === 'education') {
        resumeData.education.splice(index, 1);
        refreshStep(2);
      } else if (type === 'projects') {
        resumeData.projects.splice(index, 1);
        refreshStep(4);
      } else if (type === 'certifications') {
        resumeData.certifications.splice(index, 1);
        refreshStep(5);
      } else if (type === 'languages') {
        resumeData.languages.splice(index, 1);
        refreshStep(5);
      } else if (type === 'awards') {
        resumeData.awards.splice(index, 1);
        refreshStep(5);
      }
      saveData(resumeData);
      updatePreview();
    }
  });

  // Skills input
  initSkillsInput();

  // Stepper clicks
  formPanel.addEventListener('click', (e) => {
    const stepEl = e.target.closest('.stepper-step');
    if (stepEl) {
      const step = parseInt(stepEl.dataset.step);
      collectCurrentStepData();
      showStep(step);
    }
  });
}

function initSkillsInput() {
  const input = document.getElementById('skillInput');
  const wrapper = document.getElementById('skillsWrapper');
  if (!input || !wrapper) return;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const skill = input.value.trim().replace(/,/g, '');
      if (skill && !resumeData.skills.includes(skill)) {
        resumeData.skills.push(skill);
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.innerHTML = `${skill}<span class="skill-tag-remove" data-skill="${skill}">✕</span>`;
        wrapper.insertBefore(tag, input);
        saveData(resumeData);
        updatePreview();
      }
      input.value = '';
    }

    // Backspace to remove last skill
    if (e.key === 'Backspace' && !input.value) {
      const lastSkill = resumeData.skills.pop();
      if (lastSkill) {
        const tags = wrapper.querySelectorAll('.skill-tag');
        if (tags.length > 0) {
          tags[tags.length - 1].remove();
        }
        saveData(resumeData);
        updatePreview();
      }
    }
  });

  // Remove skill tag
  wrapper.addEventListener('click', (e) => {
    const removeEl = e.target.closest('.skill-tag-remove');
    if (removeEl) {
      const skill = removeEl.dataset.skill;
      resumeData.skills = resumeData.skills.filter(s => s !== skill);
      removeEl.parentElement.remove();
      saveData(resumeData);
      updatePreview();
    }
  });

  // Focus input when clicking wrapper
  wrapper.addEventListener('click', () => input.focus());

  // Suggested skills
  const suggestedContainer = document.getElementById('suggestedSkills');
  if (suggestedContainer) {
    suggestedContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.suggested-skill');
      if (btn) {
        const skill = btn.dataset.skill;
        if (!resumeData.skills.includes(skill)) {
          resumeData.skills.push(skill);
          const tag = document.createElement('span');
          tag.className = 'skill-tag';
          tag.innerHTML = `${skill}<span class="skill-tag-remove" data-skill="${skill}">✕</span>`;
          wrapper.insertBefore(tag, input);
          btn.style.display = 'none';
          saveData(resumeData);
          updatePreview();
        }
      }
    });
  }
}

function updateExperienceField(name, value) {
  // name format: exp-field-index
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);

  if (!resumeData.experience[index]) return;

  if (field === 'title') resumeData.experience[index].title = value;
  else if (field === 'company') resumeData.experience[index].company = value;
  else if (field === 'location') resumeData.experience[index].location = value;
  else if (field === 'start') resumeData.experience[index].startDate = value;
  else if (field === 'end') resumeData.experience[index].endDate = value;
  else if (field === 'bullets') {
    resumeData.experience[index].bullets = value.split('\n').filter(b => b.trim());
  }
}

function updateEducationField(name, value) {
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);

  if (!resumeData.education[index]) return;

  if (field === 'type') {
    resumeData.education[index].type = value;
    // Re-render the education entries to update labels
    refreshStep(2);
  } else if (field === 'degree') resumeData.education[index].degree = value;
  else if (field === 'school') resumeData.education[index].school = value;
  else if (field === 'year') resumeData.education[index].year = value;
  else if (field === 'gpa') resumeData.education[index].gpa = value;
}

function updateProjectField(name, value) {
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);
  if (!resumeData.projects || !resumeData.projects[index]) return;
  resumeData.projects[index][field] = value;
}

function updateCertField(name, value) {
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);
  if (!resumeData.certifications || !resumeData.certifications[index]) return;
  resumeData.certifications[index][field] = value;
}

function updateLangField(name, value) {
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);
  if (!resumeData.languages || !resumeData.languages[index]) return;
  resumeData.languages[index][field] = value;
}

function updateAwardField(name, value) {
  const parts = name.split('-');
  const field = parts[1];
  const index = parseInt(parts[2]);
  if (!resumeData.awards || !resumeData.awards[index]) return;
  resumeData.awards[index][field] = value;
}

function collectCurrentStepData() {
  // Data is collected in real-time via input events, so nothing needed here
}

// ---- NAVIGATION ----
function initNavigationButtons() {
  // Navigation is handled by showStep() via onclick.
  // We only need the initial prevBtn handler here.
  const prevBtn = document.getElementById('prevBtn');
  if (prevBtn) {
    prevBtn.onclick = () => {
      if (currentStep > 0) {
        collectCurrentStepData();
        showStep(currentStep - 1);
      }
    };
  }
  // nextBtn is set inside showStep() — do NOT add a second handler here
}

function showStep(step) {
  currentStep = step;

  // Update stepper
  const stepper = document.getElementById('stepper');
  if (stepper) stepper.innerHTML = renderStepper();

  // Show/hide steps
  document.querySelectorAll('.form-step').forEach((el, i) => {
    el.classList.toggle('active', i === step);
  });

  // Update nav buttons
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  if (prevBtn) {
    prevBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
  }
  if (nextBtn) {
    nextBtn.textContent = step === STEPS.length - 1 ? '📄 Download PDF' : 'Next →';
    if (step === STEPS.length - 1) {
      nextBtn.onclick = () => handleDownload();
    } else {
      nextBtn.onclick = () => {
        collectCurrentStepData();
        showStep(currentStep + 1);
      };
    }
  }

  // Re-init skills input if on skills step
  if (step === 3) {
    setTimeout(initSkillsInput, 50);
  }

  // Init photo upload if on personal step
  if (step === 0) {
    setTimeout(() => {
      const photoInput = document.getElementById('photoUpload');
      const removeBtn = document.getElementById('removePhoto');
      if (photoInput) {
        photoInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 2 * 1024 * 1024) {
            showToast('Photo must be under 2MB');
            return;
          }
          const reader = new FileReader();
          reader.onload = (ev) => {
            resumeData.personal.photo = ev.target.result;
            saveData(resumeData);
            const preview = document.getElementById('photoPreview');
            if (preview) preview.innerHTML = `<img src="${ev.target.result}" style="width:100%;height:100%;object-fit:cover;">`;
            updatePreview();
            showToast('Photo uploaded! 📷');
          };
          reader.readAsDataURL(file);
        });
      }
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          resumeData.personal.photo = '';
          saveData(resumeData);
          const preview = document.getElementById('photoPreview');
          if (preview) preview.innerHTML = '<span style="font-size:24px;opacity:0.3;">📷</span>';
          updatePreview();
          showToast('Photo removed.');
        });
      }
    }, 50);
  }
}

function refreshStep(stepIndex) {
  if (stepIndex === 1) {
    const entries = document.getElementById('experienceEntries');
    if (entries) {
      entries.innerHTML = resumeData.experience.map((exp, i) => renderExperienceEntry(exp, i)).join('');
    }
  } else if (stepIndex === 2) {
    const entries = document.getElementById('educationEntries');
    if (entries) {
      entries.innerHTML = resumeData.education.map((edu, i) => renderEducationEntry(edu, i)).join('');
    }
  } else if (stepIndex === 4) {
    const entries = document.getElementById('projectEntries');
    if (entries) {
      entries.innerHTML = (resumeData.projects || []).map((p, i) => renderProjectEntry(p, i)).join('');
    }
  } else if (stepIndex === 5) {
    const certEntries = document.getElementById('certEntries');
    if (certEntries) {
      certEntries.innerHTML = (resumeData.certifications || []).map((c, i) => renderCertEntry(c, i)).join('');
    }
    const langEntries = document.getElementById('langEntries');
    if (langEntries) {
      langEntries.innerHTML = (resumeData.languages || []).map((l, i) => renderLangEntry(l, i)).join('');
    }
    const awardEntries = document.getElementById('awardEntries');
    if (awardEntries) {
      awardEntries.innerHTML = (resumeData.awards || []).map((a, i) => renderAwardEntry(a, i)).join('');
    }
  }
}

// ---- TEMPLATE SELECTOR ----
function initTemplateSelector() {
  const selector = document.getElementById('templateSelector');
  if (!selector) return;

  selector.addEventListener('click', (e) => {
    const btn = e.target.closest('.template-btn');
    if (!btn) return;

    const template = btn.dataset.template;
    const templateConfig = TEMPLATES[template];

    // Check if premium required
    if (!templateConfig.free && !isPremium()) {
      showDownloadModal(template);
      return;
    }

    // Switch template
    resumeData.selectedTemplate = template;
    saveData(resumeData);

    // Update active state
    selector.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    updatePreview();
  });
}

// ---- PREVIEW ----
function updatePreview() {
  const previewEl = document.getElementById('resumePreview');
  if (!previewEl) return;

  const template = TEMPLATES[resumeData.selectedTemplate] || TEMPLATES.classic;
  const dataWithWatermark = {
    ...resumeData,
    showWatermark: !isPremium()
  };

  previewEl.innerHTML = template.render(dataWithWatermark);
}

// ---- DOWNLOAD ----
function initDownloadButton() {
  const btn = document.getElementById('downloadBtn');
  if (btn) {
    btn.addEventListener('click', handleDownload);
  }
}

async function handleDownload() {
  const template = TEMPLATES[resumeData.selectedTemplate];

  // If using premium template without paying, show modal
  if (!template.free && !isPremium()) {
    showDownloadModal(resumeData.selectedTemplate);
    return;
  }

  showToast('Generating PDF...');

  // Create a hidden container for PDF generation
  const pdfContainer = document.createElement('div');
  pdfContainer.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:595px;';

  const dataForPdf = {
    ...resumeData,
    showWatermark: !isPremium()
  };

  pdfContainer.innerHTML = template.render(dataForPdf);
  document.body.appendChild(pdfContainer);

  const fileName = resumeData.personal.fullName
    ? resumeData.personal.fullName.replace(/\s+/g, '_') + '_Resume'
    : 'My_Resume';

  const success = await exportToPDF(pdfContainer.firstElementChild, fileName);
  document.body.removeChild(pdfContainer);

  if (success) {
    showToast('PDF downloaded! 🎉');
  } else {
    showToast('Something went wrong. Please try again.');
  }
}

function showDownloadModal(templateKey) {
  // Remove existing modal
  const existing = document.querySelector('.download-modal-overlay');
  if (existing) existing.remove();

  const premiumTier = getTierConfig('premium');
  const proTier = getTierConfig('pro');

  const modal = document.createElement('div');
  modal.className = 'download-modal-overlay';
  modal.innerHTML = `
    <div class="download-modal">
      <h3>🔒 Unlock Premium Templates</h3>
      <p>The <strong>${TEMPLATES[templateKey].name}</strong> template is part of our Premium plan. 
         Unlock all templates, remove watermarks, and get professional PDFs.</p>
      <div class="download-options">
        <button class="btn btn-primary btn-large" id="buyPremium" style="width:100%;">
          ✨ Get Premium — ${premiumTier.displayPrice}
        </button>
        <button class="btn btn-secondary" id="buyPro" style="width:100%;">
          🚀 Get Pro (AI + Cover Letter) — ${proTier.displayPrice}
        </button>
        <div style="border-top: 1px solid var(--color-border); padding-top: var(--space-3); margin-top: var(--space-2);">
          <button class="btn btn-secondary btn-small" id="useFree" style="width:100%;">
            Continue with Free (Classic template)
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Free fallback
  modal.querySelector('#useFree').addEventListener('click', () => {
    resumeData.selectedTemplate = 'classic';
    saveData(resumeData);
    updatePreview();
    document.querySelectorAll('.template-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.template === 'classic');
    });
    modal.remove();
  });

  // Premium purchase
  modal.querySelector('#buyPremium').addEventListener('click', async () => {
    modal.remove();
    const success = await initiatePayment('premium', {
      userName: resumeData.personal.fullName,
      userEmail: resumeData.personal.email,
      userPhone: resumeData.personal.phone,
      onSuccess: (data) => {
        updatePreview();
        document.querySelectorAll('.lock-icon').forEach(el => el.remove());
        showToast('✅ Premium unlocked! All templates available.');
      },
      onDismiss: () => {
        showToast('Payment cancelled.');
      },
      onFailure: (err) => {
        showToast('Payment failed. Please try again.');
        console.error('Payment failed:', err);
      }
    });
  });

  // Pro purchase
  modal.querySelector('#buyPro').addEventListener('click', async () => {
    modal.remove();
    const success = await initiatePayment('pro', {
      userName: resumeData.personal.fullName,
      userEmail: resumeData.personal.email,
      userPhone: resumeData.personal.phone,
      onSuccess: (data) => {
        updatePreview();
        document.querySelectorAll('.lock-icon').forEach(el => el.remove());
        showToast('✅ Pro unlocked! All features available.');
      },
      onDismiss: () => {
        showToast('Payment cancelled.');
      },
      onFailure: (err) => {
        showToast('Payment failed. Please try again.');
        console.error('Payment failed:', err);
      }
    });
  });

  // Click outside to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// ---- CLEAR DATA ----
function initClearButton() {
  const btn = document.getElementById('clearBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      if (confirm('Clear all data and reset premium status? This cannot be undone.')) {
        import('../services/storage.js').then(({ clearData, setPremium }) => {
          clearData();
          setPremium(false);  // Reset premium so payment flow can be re-tested
          resumeData = getDefaultData();
          currentStep = 0;
          renderEditor(document.getElementById('app'));
          showToast('All data cleared. Premium reset.');
        });
      }
    });
  }
}

// ---- MOBILE PREVIEW ----
function initMobilePreview() {
  const toggleBtn = document.getElementById('mobilePreviewBtn');
  const previewPanel = document.getElementById('previewPanel');
  const closeBtn = document.getElementById('closeMobilePreview');

  if (toggleBtn && previewPanel) {
    toggleBtn.addEventListener('click', () => {
      previewPanel.classList.add('mobile-visible');
      closeBtn.style.display = 'block';
    });
  }

  if (closeBtn && previewPanel) {
    closeBtn.addEventListener('click', () => {
      previewPanel.classList.remove('mobile-visible');
      closeBtn.style.display = 'none';
    });
  }
}

// ---- TOAST ----
function showToast(message) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toastMessage');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}
