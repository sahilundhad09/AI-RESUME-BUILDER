// ============================================
// Cover Letter Generator — Template-based
// ============================================

/**
 * Generate a cover letter from resume data + job details
 */
export function generateCoverLetter(resumeData, jobDetails = {}) {
    const { personal, experience, skills, summary, education } = resumeData;
    const { companyName, roleName, jobDescription } = jobDetails;

    const name = personal?.fullName || 'Your Name';
    const email = personal?.email || 'your@email.com';
    const phone = personal?.phone || '';
    const title = personal?.title || roleName || getLatestTitle(experience);
    const company = companyName || '[Company Name]';
    const role = roleName || title || '[Position Title]';
    const yearsExp = calculateYears(experience);
    const topSkills = (skills || []).slice(0, 5);
    const skillStr = topSkills.length > 2 ? topSkills.slice(0, 3).join(', ') : topSkills.join(', ') || 'relevant skills';
    const achievement1 = getAchievement(experience, 0);
    const achievement2 = getAchievement(experience, 1);
    const eduStr = getEduStr(education);

    // Extract keywords from job description if provided
    const jdKeywords = jobDescription ? extractRelevantPhrases(jobDescription) : [];
    const jdSkillMatch = jdKeywords.length > 0
        ? `My experience with ${jdKeywords.slice(0, 3).join(', ')} aligns directly with your requirements. `
        : '';

    const today = new Date().toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    const letter = `${name}
${email}${phone ? '\n' + phone : ''}
${personal?.location || ''}

${today}

Hiring Manager
${company}

Dear Hiring Manager,

I am writing to express my strong interest in the ${role} position at ${company}. With ${yearsExp} of experience in ${skillStr}, I am confident that my skills and passion make me an excellent fit for this role.

${jdSkillMatch}${achievement1 ? `In my current role, ${achievement1} ` : ''}${achievement2 ? `Additionally, ${achievement2} ` : ''}These experiences have equipped me with the technical expertise and problem-solving mindset needed to make an immediate impact at ${company}.

${topSkills.length > 3
            ? `I bring strong proficiency in ${topSkills.join(', ')}, which I have applied across multiple projects and professional settings to deliver measurable results.`
            : `Throughout my career, I have consistently demonstrated a commitment to excellence, collaboration, and continuous improvement.`
        }${eduStr ? ` My academic background includes ${eduStr}, which provides a strong foundation for this role.` : ''}

I am excited about the opportunity to contribute to ${company}'s mission and would welcome the chance to discuss how my background aligns with your team's goals. I am available for an interview at your earliest convenience.

Thank you for considering my application. I look forward to hearing from you.

Sincerely,
${name}`;

    return letter;
}

function getLatestTitle(experience) {
    if (!experience || experience.length === 0) return 'professional';
    return experience[0]?.title || 'professional';
}

function calculateYears(experience) {
    if (!experience || experience.length === 0) return '1+ years';
    const count = experience.filter(e => e.title || e.company).length;
    if (count >= 5) return '7+ years';
    if (count >= 3) return '5+ years';
    if (count >= 2) return '3+ years';
    return '2+ years';
}

function getAchievement(experience, index) {
    if (!experience) return '';

    let achievementCount = 0;
    for (const exp of experience) {
        if (!exp.bullets) continue;
        for (const bullet of exp.bullets) {
            if (!bullet || bullet.trim().length < 15) continue;
            if (achievementCount === index) {
                let clean = bullet.replace(/^[•\-–\s]+/, '').trim();
                // Lowercase first letter for embedding in sentence
                clean = clean.charAt(0).toLowerCase() + clean.slice(1);
                // Remove trailing period
                clean = clean.replace(/\.$/, '');
                return clean + '.';
            }
            achievementCount++;
        }
    }
    return '';
}

function getEduStr(education) {
    if (!education || education.length === 0) return '';
    const top = education[0];
    if (top.degree && top.school) return `a ${top.degree} from ${top.school}`;
    if (top.degree) return `a ${top.degree}`;
    return '';
}

function extractRelevantPhrases(jobDesc) {
    const lower = jobDesc.toLowerCase();
    const phrases = [];

    const techPatterns = [
        'javascript', 'python', 'react', 'node.js', 'typescript', 'java',
        'sql', 'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum',
        'machine learning', 'data analysis', 'project management',
        'leadership', 'communication', 'problem solving', 'teamwork',
        'cloud computing', 'devops', 'ci/cd', 'rest api', 'microservices',
        'figma', 'ui/ux', 'digital marketing', 'seo', 'content strategy',
        'financial analysis', 'stakeholder management', 'cross-functional',
        'product management', 'customer service', 'business development'
    ];

    for (const pattern of techPatterns) {
        if (lower.includes(pattern)) {
            phrases.push(pattern.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
        }
    }

    return phrases;
}
