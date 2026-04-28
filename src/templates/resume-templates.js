// ============================================
// Resume Templates — Render Functions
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
  }
};

// Helper to safely get values
function val(v, fallback = '') {
  return v || fallback;
}

function renderContactItem(icon, value) {
  if (!value) return '';
  return `<span>${icon} ${value}</span>`;
}

function renderBullets(bullets) {
  if (!bullets || bullets.length === 0) return '';
  const items = bullets.filter(b => b.trim());
  if (items.length === 0) return '';
  return `<ul>${items.map(b => `<li>${b}</li>`).join('')}</ul>`;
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
  return entries.filter(e => e.degree || e.school).map(e => `
    <div class="resume-entry">
      <div class="entry-header">
        <h3>${val(e.degree, 'Degree')}</h3>
        <span class="entry-date">${val(e.year)}</span>
      </div>
      <div class="entry-subtitle">${val(e.school)}${e.location ? ', ' + e.location : ''}</div>
      ${e.gpa ? `<div style="font-size:9pt;color:#6b6b9a;">GPA: ${e.gpa}</div>` : ''}
    </div>
  `).join('');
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
      ${p.technologies ? `<div class="entry-subtitle">${p.technologies}</div>` : ''}
      ${p.description ? `<p style="font-size:9.5pt;color:#4a4a6a;margin-top:2px;">${p.description}</p>` : ''}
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

// Check if a section has real content (not just empty entries)
function hasProjects(data) {
  return data.projects && data.projects.some(p => p.name);
}
function hasCerts(data) {
  return data.certifications && data.certifications.length > 0 && data.certifications.some(c => c.name);
}
function hasLanguages(data) {
  return data.languages && data.languages.length > 0 && data.languages.some(l => l.name);
}
function hasAwards(data) {
  return data.awards && data.awards.length > 0 && data.awards.some(a => a.title);
}
function hasExperience(data) {
  return data.experience && data.experience.some(e => e.title || e.company);
}
function hasEducation(data) {
  return data.education && data.education.some(e => e.degree || e.school);
}

// Shared custom sections HTML generator
function renderCustomSections(data) {
  let html = '';

  if (hasProjects(data)) {
    html += `
        <div class="resume-section">
          <h2>Projects</h2>
          ${renderProjectEntries(data.projects)}
        </div>`;
  }

  if (hasCerts(data)) {
    html += `
        <div class="resume-section">
          <h2>Certifications</h2>
          ${renderCertifications(data.certifications)}
        </div>`;
  }

  if (hasLanguages(data)) {
    html += `
        <div class="resume-section">
          <h2>Languages</h2>
          ${renderLanguages(data.languages)}
        </div>`;
  }

  if (hasAwards(data)) {
    html += `
        <div class="resume-section">
          <h2>Awards & Achievements</h2>
          ${renderAwards(data.awards)}
        </div>`;
  }

  return html;
}

// ---- CLASSIC TEMPLATE ----
function renderClassic(data) {
  return `
    <div class="resume-template template-classic">
      <div class="resume-header">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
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

// ---- MODERN TEMPLATE ----
function renderModern(data) {
  // Sidebar custom sections (compact)
  let sidebarExtras = '';
  if (hasLanguages(data)) {
    sidebarExtras += `
          <h2>Languages</h2>
          <ul class="skills-list">${data.languages.filter(l => l.name).map(l =>
      `<li style="color:rgba(255,255,255,0.8);padding:4px 0;font-size:9pt;border-bottom:1px solid rgba(255,255,255,0.08);">${l.name}${l.proficiency ? ` — ${l.proficiency}` : ''}</li>`
    ).join('')}</ul>`;
  }
  if (hasCerts(data)) {
    sidebarExtras += `
          <h2>Certifications</h2>
          ${data.certifications.filter(c => c.name).map(c => `
            <div style="margin-bottom:8px;">
              <div style="font-size:8.5pt;font-weight:600;">${c.name}</div>
              ${c.issuer ? `<div style="font-size:8pt;opacity:0.7;">${c.issuer}</div>` : ''}
              ${c.date ? `<div style="font-size:7.5pt;opacity:0.5;">${c.date}</div>` : ''}
            </div>
          `).join('')}`;
  }

  return `
    <div class="resume-template template-modern">
      <div class="resume-sidebar">
        <div class="resume-contact">
          ${renderContactItem('✉', data.personal.email)}
          ${renderContactItem('☎', data.personal.phone)}
          ${renderContactItem('🔗', data.personal.linkedin)}
          ${renderContactItem('🌐', data.personal.website)}
          ${renderContactItem('📍', data.personal.location)}
        </div>

        ${data.skills && data.skills.length > 0 ? `
          <h2>Skills</h2>
          ${renderSkills(data.skills)}
        ` : ''}

        ${data.education && data.education.length > 0 ? `
          <h2>Education</h2>
          ${data.education.filter(e => e.degree || e.school).map(e => `
            <div style="margin-bottom:10px;">
              <div style="font-size:9pt;font-weight:600;">${val(e.degree)}</div>
              <div style="font-size:8.5pt;opacity:0.8;">${val(e.school)}</div>
              <div style="font-size:8pt;opacity:0.6;">${val(e.year)}</div>
            </div>
          `).join('')}
        ` : ''}

        ${sidebarExtras}
      </div>

      <div class="resume-main">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        <div class="resume-title">${val(data.personal.title, 'Professional Title')}</div>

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

// ---- CREATIVE TEMPLATE ----
function renderCreative(data) {
  return `
    <div class="resume-template template-creative">
      <div class="resume-header">
        <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
        <div class="resume-title">${val(data.personal.title, 'Professional Title')}</div>
        <div class="resume-contact">
          ${renderContactItem('✉', data.personal.email)}
          ${renderContactItem('☎', data.personal.phone)}
          ${renderContactItem('🔗', data.personal.linkedin)}
          ${renderContactItem('📍', data.personal.location)}
        </div>
      </div>

      <div class="resume-body">
        ${data.summary ? `
          <div class="resume-section">
            <h2>About Me</h2>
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
            ${renderSkills(data.skills)}
          </div>
        ` : ''}

        ${renderCustomSections(data)}

        ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
      </div>
    </div>
  `;
}

// ---- ATS CLEAN TEMPLATE ----
function renderATS(data) {
  return `
    <div class="resume-template template-ats">
      <div class="resume-name">${val(data.personal.fullName, 'Your Full Name')}</div>
      <div class="resume-contact">
        ${renderContactItem('', data.personal.email)}
        ${renderContactItem('', data.personal.phone)}
        ${renderContactItem('', data.personal.linkedin)}
        ${renderContactItem('', data.personal.location)}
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
          ${renderSkills(data.skills)}
        </div>
      ` : ''}

      ${renderCustomSections(data)}

      ${data.showWatermark ? '<div class="resume-watermark">Built with ResumeKraft — resumekraft.com</div>' : ''}
    </div>
  `;
}
