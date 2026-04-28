// ============================================
// ATS Score Checker — Browser-side keyword matching
// ============================================

// Common stop words to exclude from analysis
const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'must',
    'it', 'its', 'this', 'that', 'these', 'those', 'i', 'me', 'my', 'we',
    'our', 'you', 'your', 'he', 'she', 'they', 'them', 'their', 'what',
    'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'all', 'each',
    'every', 'both', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
    'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
    'about', 'above', 'after', 'again', 'also', 'any', 'as', 'because',
    'before', 'between', 'during', 'if', 'into', 'out', 'over', 'then',
    'through', 'under', 'until', 'up', 'while', 'able', 'work', 'working',
    'well', 'using', 'etc', 'per', 'via', 'including', 'within', 'across',
    'along', 'among', 'like', 'new', 'role', 'based', 'looking', 'strong',
    'join', 'team', 'opportunity', 'position', 'candidate', 'ideal',
    'requirements', 'required', 'preferred', 'experience', 'years', 'year',
    'responsibilities', 'qualifications', 'company', 'apply', 'please',
    'us', 'get', 'make', 'ensure', 'must', 'will', 'provide', 'support'
]);

// Important tech/skill keywords to boost
const SKILL_KEYWORDS = new Set([
    'javascript', 'python', 'java', 'typescript', 'react', 'angular', 'vue',
    'node', 'nodejs', 'express', 'django', 'flask', 'spring', 'sql', 'nosql',
    'mongodb', 'postgresql', 'mysql', 'redis', 'docker', 'kubernetes', 'aws',
    'azure', 'gcp', 'git', 'ci/cd', 'cicd', 'agile', 'scrum', 'rest', 'api',
    'graphql', 'html', 'css', 'sass', 'webpack', 'figma', 'photoshop',
    'machine learning', 'deep learning', 'ai', 'nlp', 'data science',
    'data analysis', 'tableau', 'power bi', 'excel', 'r', 'matlab',
    'tensorflow', 'pytorch', 'pandas', 'numpy', 'spark', 'hadoop',
    'microservices', 'devops', 'linux', 'nginx', 'apache', 'terraform',
    'ansible', 'jenkins', 'jira', 'confluence', 'slack', 'trello',
    'communication', 'leadership', 'management', 'problem solving',
    'critical thinking', 'teamwork', 'collaboration', 'presentation',
    'project management', 'stakeholder', 'budget', 'strategy',
    'marketing', 'seo', 'content', 'analytics', 'sales', 'crm',
    'customer', 'client', 'revenue', 'growth', 'operations', 'finance',
    'accounting', 'compliance', 'audit', 'risk', 'security', 'testing',
    'qa', 'automation', 'performance', 'optimization', 'scalable',
    'design', 'ux', 'ui', 'mobile', 'ios', 'android', 'swift', 'kotlin',
    'flutter', 'react native', 'blockchain', 'crypto', 'web3',
    'cloud', 'saas', 'b2b', 'b2c', 'startup', 'enterprise'
]);

/**
 * Analyze resume against a job description
 * Returns score, matched keywords, missing keywords, and suggestions
 */
export function analyzeATS(resumeData, jobDescription) {
    if (!jobDescription || jobDescription.trim().length < 20) {
        return {
            score: 0,
            matched: [],
            missing: [],
            suggestions: ['Paste a job description with at least a few sentences for accurate analysis.'],
            totalJDKeywords: 0
        };
    }

    // Extract text from resume data
    const resumeText = extractResumeText(resumeData).toLowerCase();

    // Extract keywords from job description
    const jdKeywords = extractKeywords(jobDescription);

    // Check which JD keywords appear in resume
    const matched = [];
    const missing = [];

    for (const keyword of jdKeywords) {
        const lowerKeyword = keyword.toLowerCase();
        // Check exact match or partial match
        if (resumeText.includes(lowerKeyword) ||
            resumeText.includes(lowerKeyword.replace(/[- ]/g, '')) ||
            resumeText.includes(lowerKeyword.replace(/s$/, ''))) {
            matched.push(keyword);
        } else {
            missing.push(keyword);
        }
    }

    // Calculate score
    const totalKeywords = jdKeywords.length;
    const score = totalKeywords > 0 ? Math.round((matched.length / totalKeywords) * 100) : 0;

    // Generate suggestions
    const suggestions = generateSuggestions(score, matched, missing, resumeData);

    return {
        score: Math.min(score, 100),
        matched,
        missing: missing.slice(0, 20), // Cap at 20 missing keywords
        suggestions,
        totalJDKeywords: totalKeywords
    };
}

function extractResumeText(data) {
    const parts = [];

    // Personal info
    if (data.personal) {
        parts.push(data.personal.fullName, data.personal.title, data.personal.location);
    }

    // Summary
    if (data.summary) parts.push(data.summary);

    // Experience
    if (data.experience) {
        data.experience.forEach(exp => {
            parts.push(exp.title, exp.company, exp.location);
            if (exp.bullets) parts.push(...exp.bullets);
        });
    }

    // Education
    if (data.education) {
        data.education.forEach(edu => {
            parts.push(edu.degree, edu.school);
        });
    }

    // Skills
    if (data.skills) parts.push(...data.skills);

    // Projects
    if (data.projects) {
        data.projects.forEach(p => {
            parts.push(p.name, p.description, p.technologies);
        });
    }

    // Certifications
    if (data.certifications) {
        data.certifications.forEach(c => parts.push(c.name, c.issuer));
    }

    return parts.filter(Boolean).join(' ');
}

function extractKeywords(text) {
    const lower = text.toLowerCase();
    const keywords = new Set();

    // Extract multi-word skill phrases first
    const multiWordPatterns = [
        'machine learning', 'deep learning', 'data science', 'data analysis',
        'project management', 'problem solving', 'critical thinking',
        'power bi', 'react native', 'ci/cd', 'node.js', 'next.js',
        'full stack', 'front end', 'back end', 'cross functional',
        'data driven', 'customer service', 'supply chain', 'quality assurance',
        'user experience', 'product management', 'business development',
        'content marketing', 'social media', 'digital marketing',
        'financial analysis', 'risk management', 'team leadership',
        'software development', 'system design', 'web development',
        'mobile development', 'database management', 'cloud computing',
        'version control', 'technical writing', 'public speaking'
    ];

    for (const phrase of multiWordPatterns) {
        if (lower.includes(phrase)) {
            keywords.add(capitalizePhrase(phrase));
        }
    }

    // Extract single words
    const words = lower
        .replace(/[^a-z0-9+#.\/ -]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2 && !STOP_WORDS.has(w));

    // Count word frequency
    const wordFreq = {};
    for (const word of words) {
        if (STOP_WORDS.has(word)) continue;
        wordFreq[word] = (wordFreq[word] || 0) + 1;
    }

    // Get top keywords by frequency (appear 2+ times or are known skills)
    const sorted = Object.entries(wordFreq)
        .filter(([word, count]) => count >= 2 || SKILL_KEYWORDS.has(word))
        .sort((a, b) => {
            // Prioritize known skill keywords
            const aSkill = SKILL_KEYWORDS.has(a[0]) ? 10 : 0;
            const bSkill = SKILL_KEYWORDS.has(b[0]) ? 10 : 0;
            return (bSkill + b[1]) - (aSkill + a[1]);
        });

    for (const [word] of sorted.slice(0, 30)) {
        keywords.add(capitalizePhrase(word));
    }

    return [...keywords];
}

function capitalizePhrase(phrase) {
    return phrase.split(' ').map(w =>
        w.charAt(0).toUpperCase() + w.slice(1)
    ).join(' ');
}

function generateSuggestions(score, matched, missing, resumeData) {
    const suggestions = [];

    if (score >= 80) {
        suggestions.push('🎯 Excellent match! Your resume aligns well with this job.');
    } else if (score >= 60) {
        suggestions.push('👍 Good match, but there\'s room to improve. Add missing keywords where relevant.');
    } else if (score >= 40) {
        suggestions.push('⚠️ Moderate match. Consider tailoring your resume to include more job-specific terms.');
    } else {
        suggestions.push('❌ Low match. This resume may not pass ATS filters. Significant tailoring needed.');
    }

    if (missing.length > 0) {
        const topMissing = missing.slice(0, 5).join(', ');
        suggestions.push(`Add these high-priority keywords: ${topMissing}`);
    }

    if (!resumeData.summary) {
        suggestions.push('Add a Professional Summary — ATS systems often scan the top section first.');
    }

    if (resumeData.skills && resumeData.skills.length < 5) {
        suggestions.push('Add more skills — aim for 8-15 relevant skills for better keyword coverage.');
    }

    if (resumeData.experience) {
        const hasBullets = resumeData.experience.some(e => e.bullets && e.bullets.length > 0);
        if (!hasBullets) {
            suggestions.push('Add bullet points to your experience — use action verbs and specific metrics.');
        }
    }

    return suggestions;
}
