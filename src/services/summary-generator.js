// ============================================
// Smart Summary Generator — Template-based
// ============================================

/**
 * Generate a professional summary from resume data
 * Returns 3 different style variations
 */
export function generateSummary(resumeData) {
    const { personal, experience, education, skills, projects } = resumeData;
    const summaries = [];

    const name = personal?.fullName || 'Professional';
    const title = personal?.title || detectTitle(experience);
    const yearsExp = calculateYears(experience);
    const topSkills = (skills || []).slice(0, 5);
    const skillStr = topSkills.length > 0 ? topSkills.join(', ') : 'relevant domain skills';
    const topSkills3 = topSkills.slice(0, 3).join(', ');
    const industry = detectIndustry(experience, skills);
    const achievement = extractTopAchievement(experience);
    const hasProjects = projects && projects.some(p => p.name);
    const eduStr = extractEdu(education);

    // Style 1: Results-driven professional
    summaries.push(
        `Results-driven ${title} with ${yearsExp} of experience specializing in ${topSkills3 || 'delivering high-impact solutions'}. ` +
        `${achievement ? achievement + ' ' : ''}` +
        `Passionate about ${getPassion(industry)} and consistently driving measurable outcomes for organizations.`
    );

    // Style 2: Detail-oriented with metrics
    summaries.push(
        `${yearsExp} experienced ${title} with a proven track record in ${industry || 'the industry'}. ` +
        `Skilled in ${skillStr}${eduStr ? ', backed by ' + eduStr : ''}. ` +
        `${achievement ? achievement + ' ' : ''}` +
        `Seeking to leverage expertise to drive growth and innovation.`
    );

    // Style 3: Dynamic and forward-looking
    summaries.push(
        `Dynamic ${title} bringing ${yearsExp} of hands-on experience in ${topSkills3 || 'solving complex challenges'}. ` +
        `${hasProjects ? 'Demonstrated ability to build and ship products from concept to production. ' : ''}` +
        `Known for ${getStrength(industry)} and a commitment to continuous learning and excellence.`
    );

    return summaries;
}

function detectTitle(experience) {
    if (!experience || experience.length === 0) return 'professional';
    const latest = experience[0];
    return latest.title || 'professional';
}

function calculateYears(experience) {
    if (!experience || experience.length === 0) return '1+ years';

    const years = experience.length;
    if (years >= 5) return '7+ years';
    if (years >= 3) return '5+ years';
    if (years >= 2) return '3+ years';

    // Try to parse from dates
    const first = experience[experience.length - 1];
    const last = experience[0];

    if (first?.startDate && last?.endDate) {
        const startYear = extractYear(first.startDate);
        const endYear = last.endDate?.toLowerCase() === 'present'
            ? new Date().getFullYear()
            : extractYear(last.endDate);

        if (startYear && endYear) {
            const diff = endYear - startYear;
            if (diff > 0) return `${diff}+ years`;
        }
    }

    return '2+ years';
}

function extractYear(dateStr) {
    if (!dateStr) return null;
    const match = dateStr.match(/\d{4}/);
    return match ? parseInt(match[0]) : null;
}

function detectIndustry(experience, skills) {
    const allText = [
        ...(experience || []).map(e => `${e.title} ${e.company} ${(e.bullets || []).join(' ')}`),
        ...(skills || [])
    ].join(' ').toLowerCase();

    if (matches(allText, ['software', 'developer', 'engineer', 'programming', 'code', 'web', 'app', 'frontend', 'backend', 'fullstack'])) return 'software development';
    if (matches(allText, ['data', 'analytics', 'machine learning', 'ai', 'science', 'statistics'])) return 'data science & analytics';
    if (matches(allText, ['design', 'ui', 'ux', 'figma', 'graphic', 'creative'])) return 'design & user experience';
    if (matches(allText, ['marketing', 'seo', 'content', 'digital', 'brand', 'social media'])) return 'digital marketing';
    if (matches(allText, ['sales', 'business development', 'account', 'revenue', 'client'])) return 'sales & business development';
    if (matches(allText, ['finance', 'accounting', 'audit', 'banking', 'investment'])) return 'finance & accounting';
    if (matches(allText, ['product', 'product manager', 'roadmap', 'stakeholder'])) return 'product management';
    if (matches(allText, ['devops', 'cloud', 'aws', 'infrastructure', 'deployment'])) return 'cloud & DevOps';
    if (matches(allText, ['hr', 'recruitment', 'hiring', 'talent', 'people'])) return 'human resources';
    if (matches(allText, ['project', 'program', 'coordination', 'planning'])) return 'project management';

    return 'the industry';
}

function matches(text, keywords) {
    return keywords.some(kw => text.includes(kw));
}

function extractTopAchievement(experience) {
    if (!experience) return '';

    for (const exp of experience) {
        if (!exp.bullets) continue;
        for (const bullet of exp.bullets) {
            if (!bullet) continue;
            // Look for bullets with numbers/percentages
            if (/\d+%|\d+\+|₹|increased|reduced|improved|grew|saved|delivered|achieved/i.test(bullet)) {
                const clean = bullet.replace(/^[•\-–\s]+/, '').trim();
                if (clean.length > 20 && clean.length < 150) {
                    return clean.charAt(0).toUpperCase() + clean.slice(1) + '.';
                }
            }
        }
    }
    return '';
}

function extractEdu(education) {
    if (!education || education.length === 0) return '';
    const top = education[0];
    if (top.degree && top.school) {
        return `a ${top.degree} from ${top.school}`;
    }
    if (top.degree) return `a ${top.degree}`;
    return '';
}

function getPassion(industry) {
    const passions = {
        'software development': 'building scalable applications and writing clean, maintainable code',
        'data science & analytics': 'uncovering data-driven insights and solving complex analytical challenges',
        'design & user experience': 'crafting intuitive, user-centered interfaces that delight users',
        'digital marketing': 'building data-driven marketing strategies that drive growth',
        'sales & business development': 'building lasting client relationships and driving revenue growth',
        'finance & accounting': 'ensuring financial accuracy and driving strategic business decisions',
        'product management': 'translating user needs into impactful product features',
        'cloud & DevOps': 'building reliable, scalable infrastructure and streamlining deployment pipelines',
        'human resources': 'building inclusive, high-performing teams and fostering employee growth',
        'project management': 'delivering projects on time and exceeding stakeholder expectations'
    };
    return passions[industry] || 'delivering high-impact results and continuous professional growth';
}

function getStrength(industry) {
    const strengths = {
        'software development': 'technical problem-solving, clean architecture, and collaborative development',
        'data science & analytics': 'analytical rigor, actionable insights, and cross-functional data storytelling',
        'design & user experience': 'creative problem-solving, pixel-perfect execution, and user empathy',
        'digital marketing': 'creative strategy, data-driven optimization, and ROI-focused execution',
        'sales & business development': 'consultative selling, strategic networking, and exceeding targets',
        'finance & accounting': 'meticulous attention to detail, regulatory compliance, and strategic planning',
        'product management': 'strategic vision, stakeholder alignment, and user-centric decision making',
        'cloud & DevOps': 'infrastructure automation, system reliability, and security best practices',
        'project management': 'stakeholder management, risk mitigation, and delivering complex milestones'
    };
    return strengths[industry] || 'delivering results, teamwork, and continuous improvement';
}
