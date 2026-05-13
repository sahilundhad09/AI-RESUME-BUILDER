// ============================================
// Resume Templates — Enhanced Render Functions
// ============================================

export const TEMPLATES = {
  classic: {
    name: 'Classic',
    free: true,
    render: renderClassic
  },
  modern: {
    name: 'Modern',
    free: false,
    render: renderModern
  },
  creative: {
    name: 'Creative',
    free: false,
    render: renderCreative
  },
  ats: {
    name: 'ATS Clean',
    free: false,
    render: renderATS
  },
  elegant: {
    name: 'Elegant',
    free: false,
    render: renderElegant
  },
  minimal: {
    name: 'Minimal',
    free: false,
    render: renderMinimal
  }
};

// ---- HELPERS ----
function val(v, fallback = '') { return v || fallback; }

function renderContactItem(icon, value, cssClass = '') {
  if (!value) return '';
  return `<span class="contact-item ${cssClass}"><span class="contact-icon">${icon}</span>${value}</span>`;
}

function renderBullets(bullets) {
  if (!bullets || bullets.length === 0) return '';
  const items = bullets.filter(b => b.trim());
  if (items.length === 0) return '';
  return `<ul class="entry-bullets">${items.map(b => `<li>${b}</li>`).join('')}</ul>`;
}

function renderExperienceEntries(entries) {
  if (!entries || entries.length === 0) return '';
  return entries.filter(e => e.title || e.company).map(e => `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(e.title, 'Position Title')}</h3>
        <span class="entry-date">${val(e.startDate)}${e.endDate ? ' — ' + e.endDate : e.current ? ' — Present' : ''}</span>
      </div>
      <div class="entry-subtitle">${val(e.company)}${e.location ? ', ' + e.location : ''}</div>
      ${renderBullets(e.bullets)}
    </div>
  `).join('');
}

function renderEducationEntries(entries) {
  if (!entries || entries.length === 0) return '';
  return entries.filter(e => e.degree || e.school).map(e => {
    const isSchool = e.type === 'school';
    const gradeLabel = isSchool ? 'Percentage' : 'GPA';
    return `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(e.degree, 'Degree')}</h3>
        <span class="entry-date">${val(e.year)}</span>
      </div>
      <div class="entry-subtitle">${val(e.school)}${e.location ? ', ' + e.location : ''}</div>
      ${e.gpa ? `<div class="edu-grade">${gradeLabel}: ${e.gpa}</div>` : ''}
    </div>
  `;
  }).join('');
}

function renderSkills(skills, className = 'skills-list') {
  if (!skills || skills.length === 0) return '';
  return `<ul class="${className}">${skills.map(s => `<li>${s}</li>`).join('')}</ul>`;
}

function renderProjectEntries(projects) {
  if (!projects || projects.length === 0) return '';
  return projects.filter(p => p.name).map(p => `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(p.name)}</h3>
        ${p.link ? `<span class="entry-date">${p.link}</span>` : ''}
      </div>
      ${p.technologies ? `<div class="entry-subtitle tech-line">${p.technologies}</div>` : ''}
      ${p.description ? `<p class="entry-desc">${p.description}</p>` : ''}
    </div>
  `).join('');
}

function renderCertifications(certs) {
  if (!certs || certs.length === 0) return '';
  return certs.filter(c => c.name).map(c => `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(c.name)}</h3>
        <span class="entry-date">${val(c.date)}</span>
      </div>
      ${c.issuer ? `<div class="entry-subtitle">${c.issuer}</div>` : ''}
    </div>
  `).join('');
}

function renderLanguages(languages) {
  if (!languages || languages.length === 0) return '';
  return `<ul class="skills-list">${languages.filter(l => l.name).map(l =>
    `<li>${l.name}${l.proficiency ? ` — ${l.proficiency}` : ''}</li>`
  ).join('')}</ul>`;
}

function renderAwards(awards) {
  if (!awards || awards.length === 0) return '';
  return awards.filter(a => a.title).map(a => `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(a.title)}</h3>
        <span class="entry-date">${val(a.date)}</span>
      </div>
      ${a.issuer ? `<div class="entry-subtitle">${a.issuer}</div>` : ''}
    </div>
  `).join('');
}

// Section checkers
function hasProjects(d) { return d.projects && d.projects.some(p => p.name); }
function hasCerts(d) { return d.certifications && d.certifications.some(c => c.name); }
function hasLanguages(d) { return d.languages && d.languages.some(l => l.name); }
function hasAwards(d) { return d.awards && d.awards.some(a => a.title); }
function hasExperience(d) { return d.experience && d.experience.some(e => e.title || e.company); }
function hasEducation(d) { return d.education && d.education.some(e => e.degree || e.school); }

// Shared custom sections
function renderCustomSections(data) {
  let html = '';
  if (hasProjects(data)) {
    html += `<div class="resume-section"><h2>Projects</h2>${renderProjectEntries(data.projects)}</div>`;
  }
  if (hasCerts(data)) {
    html += `<div class="resume-section"><h2>Certifications</h2>${renderCertifications(data.certifications)}</div>`;
  }
  if (hasLanguages(data)) {
    html += `<div class="resume-section"><h2>Languages</h2>${renderLanguages(data.languages)}</div>`;
  }
  if (hasAwards(data)) {
    html += `<div class="resume-section"><h2>Awards & Achievements</h2>${renderAwards(data.awards)}</div>`;
  }
  return html;
}

// ================================================================
// TEMPLATE 1: CLASSIC — Clean professional with accent top bar
// ================================================================
function renderClassic(data) {
  return `
    <div class="resume-template template-classic">
      <div class="classic-accent-bar"></div>
      <div class="resume-header">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        ${data.personal.title ? `<div class="resume-title">${data.personal.title}</div>` : ''}
        <div class="resume-contact">
          ${renderContactItem('✉', data.personal.email)}
          ${renderContactItem('☎', data.personal.phone)}
          ${renderContactItem('🔗', data.personal.linkedin)}
          ${renderContactItem('📍', data.personal.location)}
        </div>
      </div>

      ${data.summary ? `
        <div class="resume-section">
          <h2>Professional Summary</h2>
          <p class="resume-summary">${data.summary}</p>
        </div>
      ` : ''}

      ${hasExperience(data) ? `
        <div class="resume-section">
          <h2>Work Experience</h2>
          ${renderExperienceEntries(data.experience)}
        </div>
      ` : ''}

      ${hasEducation(data) ? `
        <div class="resume-section">
          <h2>Education</h2>
          ${renderEducationEntries(data.education)}
        </div>
      ` : ''}

      ${data.skills && data.skills.length > 0 ? `
        <div class="resume-section">
          <h2>Skills</h2>
          ${renderSkills(data.skills)}
        </div>
      ` : ''}

      ${renderCustomSections(data)}
      ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
    </div>
  `;
}

// ================================================================
// TEMPLATE 2: MODERN — Sidebar layout with photo support
// ================================================================
function renderModern(data) {
  let sidebarExtras = '';
  if (hasLanguages(data)) {
    sidebarExtras += `<div class="sidebar-section"><h2>Languages</h2>
      <ul class="sidebar-list">${data.languages.filter(l => l.name).map(l =>
      `<li><span class="sidebar-item-text">${l.name}</span>${l.proficiency ? `<span class="sidebar-item-sub">${l.proficiency}</span>` : ''}</li>`
    ).join('')}</ul></div>`;
  }
  if (hasCerts(data)) {
    sidebarExtras += `<div class="sidebar-section"><h2>Certifications</h2>
      ${data.certifications.filter(c => c.name).map(c => `
        <div class="sidebar-cert">
          <div class="cert-name">${c.name}</div>
          ${c.issuer ? `<div class="cert-issuer">${c.issuer}</div>` : ''}
          ${c.date ? `<div class="cert-date">${c.date}</div>` : ''}
        </div>
      `).join('')}</div>`;
  }

  return `
    <div class="resume-template template-modern">
      <div class="resume-sidebar">
        ${data.personal.photo ? `
          <div class="sidebar-photo">
            <img src="${data.personal.photo}" alt="Photo">
          </div>
        ` : `
          <div class="sidebar-photo-placeholder">
            <span>${(data.personal.fullName || 'U')[0].toUpperCase()}</span>
          </div>
        `}

        <div class="sidebar-section">
          <h2>Contact</h2>
          <div class="resume-contact">
            ${renderContactItem('✉', data.personal.email)}
            ${renderContactItem('☎', data.personal.phone)}
            ${renderContactItem('🔗', data.personal.linkedin)}
            ${renderContactItem('🌐', data.personal.website)}
            ${renderContactItem('📍', data.personal.location)}
          </div>
        </div>

        ${data.skills && data.skills.length > 0 ? `
          <div class="sidebar-section">
            <h2>Skills</h2>
            ${renderSkills(data.skills)}
          </div>
        ` : ''}

        ${hasEducation(data) ? `
          <div class="sidebar-section">
            <h2>Education</h2>
            ${data.education.filter(e => e.degree || e.school).map(e => {
    const isSchool = e.type === 'school';
    return `
              <div class="sidebar-edu">
                <div class="edu-degree">${val(e.degree)}</div>
                <div class="edu-school">${val(e.school)}</div>
                <div class="edu-year">${val(e.year)}</div>
                ${e.gpa ? `<div class="edu-grade">${isSchool ? 'Percentage' : 'GPA'}: ${e.gpa}</div>` : ''}
              </div>
            `}).join('')}
          </div>
        ` : ''}

        ${sidebarExtras}
      </div>

      <div class="resume-main">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        <div class="resume-title">${val(data.personal.title, 'Professional Title')}</div>
        <div class="modern-title-line"></div>

        ${data.summary ? `
          <div class="resume-section">
            <h2>About</h2>
            <p class="resume-summary">${data.summary}</p>
          </div>
        ` : ''}

        ${hasExperience(data) ? `
          <div class="resume-section">
            <h2>Experience</h2>
            ${renderExperienceEntries(data.experience)}
          </div>
        ` : ''}

        ${hasProjects(data) ? `
          <div class="resume-section">
            <h2>Projects</h2>
            ${renderProjectEntries(data.projects)}
          </div>
        ` : ''}

        ${hasAwards(data) ? `
          <div class="resume-section">
            <h2>Awards</h2>
            ${renderAwards(data.awards)}
          </div>
        ` : ''}

        ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
      </div>
    </div>
  `;
}

// ================================================================
// TEMPLATE 3: CREATIVE — Bold gradient header with personality
// ================================================================
function renderCreative(data) {
  return `
    <div class="resume-template template-creative">
      <div class="resume-header">
        <div class="creative-header-bg"></div>
        <div class="creative-header-content">
          ${data.personal.photo ? `<div class="creative-photo"><img src="${data.personal.photo}" alt="Photo"></div>` : ''}
          <div class="creative-header-text">
            <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
            <div class="resume-title">${val(data.personal.title, 'Professional Title')}</div>
            <div class="resume-contact">
              ${renderContactItem('✉', data.personal.email)}
              ${renderContactItem('☎', data.personal.phone)}
              ${renderContactItem('🔗', data.personal.linkedin)}
              ${renderContactItem('📍', data.personal.location)}
            </div>
          </div>
        </div>
      </div>

      <div class="resume-body">
        <div class="creative-columns">
          <div class="creative-main">
            ${data.summary ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> About Me</h2>
                <p class="resume-summary">${data.summary}</p>
              </div>
            ` : ''}

            ${hasExperience(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Experience</h2>
                ${renderExperienceEntries(data.experience)}
              </div>
            ` : ''}

            ${hasProjects(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Projects</h2>
                ${renderProjectEntries(data.projects)}
              </div>
            ` : ''}
          </div>

          <div class="creative-side">
            ${hasEducation(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Education</h2>
                ${renderEducationEntries(data.education)}
              </div>
            ` : ''}

            ${data.skills && data.skills.length > 0 ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Skills</h2>
                ${renderSkills(data.skills)}
              </div>
            ` : ''}

            ${hasCerts(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Certifications</h2>
                ${renderCertifications(data.certifications)}
              </div>
            ` : ''}

            ${hasLanguages(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Languages</h2>
                ${renderLanguages(data.languages)}
              </div>
            ` : ''}

            ${hasAwards(data) ? `
              <div class="resume-section">
                <h2><span class="section-icon">◆</span> Awards</h2>
                ${renderAwards(data.awards)}
              </div>
            ` : ''}
          </div>
        </div>
        ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
      </div>
    </div>
  `;
}

// ================================================================
// TEMPLATE 4: ATS CLEAN — Maximum parsability, zero decoration
// ================================================================
function renderATS(data) {
  return `
    <div class="resume-template template-ats">
      <div class="ats-header">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        ${data.personal.title ? `<div class="ats-title">${data.personal.title}</div>` : ''}
        <div class="resume-contact">
          ${data.personal.email ? `<span>${data.personal.email}</span>` : ''}
          ${data.personal.phone ? `<span>${data.personal.phone}</span>` : ''}
          ${data.personal.linkedin ? `<span>${data.personal.linkedin}</span>` : ''}
          ${data.personal.location ? `<span>${data.personal.location}</span>` : ''}
        </div>
      </div>

      ${data.summary ? `
        <div class="resume-section">
          <h2>Summary</h2>
          <p class="resume-summary">${data.summary}</p>
        </div>
      ` : ''}

      ${hasExperience(data) ? `
        <div class="resume-section">
          <h2>Professional Experience</h2>
          ${renderExperienceEntries(data.experience)}
        </div>
      ` : ''}

      ${hasEducation(data) ? `
        <div class="resume-section">
          <h2>Education</h2>
          ${renderEducationEntries(data.education)}
        </div>
      ` : ''}

      ${data.skills && data.skills.length > 0 ? `
        <div class="resume-section">
          <h2>Skills</h2>
          <div class="ats-skills">${data.skills.join(' • ')}</div>
        </div>
      ` : ''}

      ${renderCustomSections(data)}
      ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
    </div>
  `;
}

// ================================================================
// TEMPLATE 5: ELEGANT — Refined serif, 2-column body with accents
// ================================================================
function renderElegant(data) {
  return `
    <div class="resume-template template-elegant">
      <div class="resume-header">
        <div class="elegant-name-block">
          ${data.personal.photo ? `<div class="elegant-photo"><img src="${data.personal.photo}" alt="Photo"></div>` : ''}
          <div>
            <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
            <div class="resume-title">${val(data.personal.title, 'Professional Title')}</div>
          </div>
        </div>
        <div class="resume-contact elegant-contact">
          ${data.personal.email ? `<span>✉ ${data.personal.email}</span>` : ''}
          ${data.personal.phone ? `<span>☎ ${data.personal.phone}</span>` : ''}
          ${data.personal.linkedin ? `<span>🔗 ${data.personal.linkedin}</span>` : ''}
          ${data.personal.location ? `<span>📍 ${data.personal.location}</span>` : ''}
        </div>
      </div>

      <div class="elegant-divider"></div>

      <div class="elegant-body">
        <div class="elegant-main">
          ${data.summary ? `
            <div class="resume-section">
              <h2>Profile</h2>
              <p class="resume-summary">${data.summary}</p>
            </div>
          ` : ''}

          ${hasExperience(data) ? `
            <div class="resume-section">
              <h2>Experience</h2>
              ${renderExperienceEntries(data.experience)}
            </div>
          ` : ''}

          ${hasProjects(data) ? `
            <div class="resume-section">
              <h2>Projects</h2>
              ${renderProjectEntries(data.projects)}
            </div>
          ` : ''}
        </div>

        <div class="elegant-side">
          ${hasEducation(data) ? `
            <div class="resume-section">
              <h2>Education</h2>
              ${renderEducationEntries(data.education)}
            </div>
          ` : ''}

          ${data.skills && data.skills.length > 0 ? `
            <div class="resume-section">
              <h2>Skills</h2>
              ${renderSkills(data.skills)}
            </div>
          ` : ''}

          ${hasCerts(data) ? `
            <div class="resume-section">
              <h2>Certifications</h2>
              ${renderCertifications(data.certifications)}
            </div>
          ` : ''}

          ${hasLanguages(data) ? `
            <div class="resume-section">
              <h2>Languages</h2>
              ${renderLanguages(data.languages)}
            </div>
          ` : ''}

          ${hasAwards(data) ? `
            <div class="resume-section">
              <h2>Awards</h2>
              ${renderAwards(data.awards)}
            </div>
          ` : ''}
        </div>
      </div>

      ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
    </div>
  `;
}

// ================================================================
// TEMPLATE 6: MINIMAL — Ultra-clean, whitespace-focused
// ================================================================
function renderMinimal(data) {
  return `
    <div class="resume-template template-minimal">
      <div class="resume-header">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        <div class="minimal-rule"></div>
        <div class="minimal-contact">
          ${[data.personal.email, data.personal.phone, data.personal.linkedin, data.personal.location]
      .filter(Boolean).join('  ·  ')}
        </div>
      </div>

      ${data.summary ? `
        <div class="resume-section">
          <p class="resume-summary">${data.summary}</p>
        </div>
      ` : ''}

      ${hasExperience(data) ? `
        <div class="resume-section">
          <h2>Experience</h2>
          ${renderExperienceEntries(data.experience)}
        </div>
      ` : ''}

      ${hasEducation(data) ? `
        <div class="resume-section">
          <h2>Education</h2>
          ${renderEducationEntries(data.education)}
        </div>
      ` : ''}

      ${data.skills && data.skills.length > 0 ? `
        <div class="resume-section">
          <h2>Skills</h2>
          <div class="minimal-skills">${data.skills.join('  ·  ')}</div>
        </div>
      ` : ''}

      ${hasProjects(data) ? `
        <div class="resume-section">
          <h2>Projects</h2>
          ${renderProjectEntries(data.projects)}
        </div>
      ` : ''}

      ${hasCerts(data) ? `
        <div class="resume-section">
          <h2>Certifications</h2>
          ${renderCertifications(data.certifications)}
        </div>
      ` : ''}

      ${hasLanguages(data) ? `
        <div class="resume-section">
          <h2>Languages</h2>
          <div class="minimal-skills">${data.languages.filter(l => l.name).map(l =>
        `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`
      ).join('  ·  ')}</div>
        </div>
      ` : ''}

      ${hasAwards(data) ? `
        <div class="resume-section">
          <h2>Awards</h2>
          ${renderAwards(data.awards)}
        </div>
      ` : ''}

      ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
    </div>
  `;
}
