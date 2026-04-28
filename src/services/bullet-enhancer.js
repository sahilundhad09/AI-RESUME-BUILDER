// ============================================
// Smart Bullet Point Enhancer — Template-based
// ============================================

/**
 * Given a weak bullet point & optional role context,
 * return 3 enhanced versions using action verbs + metrics templates
 */
export function enhanceBullet(weakBullet, roleTitle = '') {
    const lower = weakBullet.toLowerCase().trim();
    if (!lower || lower.length < 3) return [];

    const suggestions = [];
    const role = roleTitle.toLowerCase();

    // Detect intent from the weak bullet
    const patterns = getMatchingPatterns(lower, role);

    if (patterns.length > 0) {
        suggestions.push(...patterns.slice(0, 3));
    } else {
        // Fallback: enhance with generic action verb templates
        suggestions.push(...genericEnhance(weakBullet));
    }

    return suggestions;
}

function getMatchingPatterns(text, role) {
    const results = [];

    // ---- TEAM / MANAGEMENT ----
    if (matches(text, ['managed', 'led', 'lead', 'team', 'supervised', 'oversaw', 'headed'])) {
        results.push(
            'Led a cross-functional team of [X] members, delivering projects [Y]% ahead of schedule',
            'Managed and mentored a team of [X] professionals, resulting in [Y]% improvement in team productivity',
            'Spearheaded [project/initiative] across [X] departments, driving [Y]% increase in operational efficiency'
        );
    }

    // ---- DEVELOPMENT / CODING ----
    if (matches(text, ['developed', 'built', 'created', 'coded', 'programmed', 'implemented', 'designed system', 'built app', 'website', 'application'])) {
        results.push(
            'Developed and deployed [application/feature] using [technologies], serving [X]+ users with [Y]% uptime',
            'Architected and built scalable [system/application] that reduced [metric] by [X]% and improved performance by [Y]%',
            'Engineered [feature/module] from scratch, cutting development time by [X]% through reusable component architecture'
        );
    }

    // ---- SALES / REVENUE ----
    if (matches(text, ['sold', 'sales', 'revenue', 'business', 'client', 'customer', 'deals', 'accounts', 'generated'])) {
        results.push(
            'Generated ₹[X]L+ in revenue through strategic client acquisition, exceeding quarterly targets by [Y]%',
            'Closed [X]+ enterprise deals worth ₹[Y]L, growing the account portfolio by [Z]% year-over-year',
            'Drove [X]% increase in sales pipeline through targeted outreach and relationship management'
        );
    }

    // ---- OPTIMIZATION / IMPROVEMENT ----
    if (matches(text, ['improved', 'optimized', 'enhanced', 'increased', 'boosted', 'reduced', 'decreased', 'streamlined', 'fixed', 'resolved'])) {
        results.push(
            'Optimized [system/process] reducing [metric] by [X]%, saving [Y] hours per week in operational overhead',
            'Improved [metric] by [X]% through strategic [approach], resulting in ₹[Y]L annual cost savings',
            'Streamlined [process] by implementing [solution], reducing turnaround time from [X] days to [Y] days'
        );
    }

    // ---- DATA / ANALYSIS ----
    if (matches(text, ['analyzed', 'analysis', 'data', 'report', 'dashboard', 'insights', 'metrics', 'research'])) {
        results.push(
            'Conducted in-depth data analysis across [X] data points, uncovering insights that drove [Y]% revenue growth',
            'Built automated reporting dashboards using [tools], reducing manual reporting time by [X]% and improving decision-making speed',
            'Analyzed [dataset/market/user behavior] to identify trends, presenting actionable recommendations to senior leadership'
        );
    }

    // ---- DESIGN / UI / UX ----
    if (matches(text, ['designed', 'design', 'ui', 'ux', 'wireframe', 'prototype', 'figma', 'user interface', 'mockup'])) {
        results.push(
            'Designed intuitive user interfaces for [product] resulting in [X]% increase in user engagement and [Y]% reduction in bounce rate',
            'Created end-to-end design system with [X]+ reusable components, accelerating product development by [Y]%',
            'Led UX research with [X]+ users, redesigning key flows that improved conversion rate by [Y]%'
        );
    }

    // ---- MARKETING / CONTENT ----
    if (matches(text, ['marketing', 'content', 'social media', 'campaign', 'brand', 'seo', 'traffic', 'engagement', 'digital'])) {
        results.push(
            'Executed multi-channel marketing campaigns reaching [X]K+ audience, driving [Y]% increase in qualified leads',
            'Grew organic traffic by [X]% through SEO optimization and content strategy, ranking for [Y]+ target keywords',
            'Managed social media presence across [X] platforms, increasing follower engagement by [Y]% and brand reach by [Z]%'
        );
    }

    // ---- TEACHING / TRAINING ----
    if (matches(text, ['trained', 'taught', 'mentored', 'onboarded', 'coaching', 'workshop', 'presentation', 'instructor'])) {
        results.push(
            'Trained and onboarded [X]+ new team members, reducing ramp-up time by [Y]% through structured mentoring program',
            'Conducted [X]+ workshops and knowledge-sharing sessions, improving team skill proficiency by [Y]%',
            'Mentored [X] junior developers, with [Y]% receiving promotions within 12 months'
        );
    }

    // ---- TESTING / QA ----
    if (matches(text, ['tested', 'testing', 'qa', 'quality', 'bug', 'automation', 'regression'])) {
        results.push(
            'Implemented automated test suite with [X]+ test cases, achieving [Y]% code coverage and reducing bugs by [Z]%',
            'Led quality assurance for [product/release], identifying and resolving [X]+ critical issues before launch',
            'Reduced production defects by [X]% through implementation of CI/CD pipeline with automated regression testing'
        );
    }

    // ---- PROJECT / PLANNING ----
    if (matches(text, ['project', 'planned', 'coordinated', 'organized', 'delivered', 'launched', 'executed', 'deployed'])) {
        results.push(
            'Successfully delivered [project] on-time and under-budget, coordinating [X]+ stakeholders across [Y] departments',
            'Launched [product/feature] serving [X]+ users from concept to production in [Y] weeks, [Z]% faster than estimated',
            'Coordinated end-to-end project execution with ₹[X]L budget, achieving all milestones with [Y]% client satisfaction'
        );
    }

    // ---- COMMUNICATION / WRITING ----
    if (matches(text, ['communicated', 'wrote', 'documented', 'presented', 'collaborated', 'liaised', 'stakeholder'])) {
        results.push(
            'Collaborated with [X]+ cross-functional teams to align product roadmap, ensuring [Y]% on-time delivery of features',
            'Authored technical documentation for [system/API], reducing onboarding time for new developers by [X]%',
            'Presented quarterly business reviews to C-suite stakeholders, securing ₹[X]L budget approval for strategic initiatives'
        );
    }

    return results;
}

function genericEnhance(bullet) {
    const clean = bullet.replace(/^[•\-–\s]+/, '').trim();
    if (!clean) return [];

    // Capitalize first word and add metrics template
    const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);

    return [
        `Spearheaded ${clean.toLowerCase()}, resulting in [X]% improvement in [key metric]`,
        `Successfully ${clean.toLowerCase()}, impacting [X]+ users/stakeholders and driving measurable outcomes`,
        `${capitalized}, achieving [X]% improvement over previous benchmarks through strategic execution`
    ];
}

function matches(text, keywords) {
    return keywords.some(kw => text.includes(kw));
}

/**
 * Get suggested action verbs organized by category
 */
export function getActionVerbs() {
    return {
        'Leadership': ['Spearheaded', 'Directed', 'Orchestrated', 'Championed', 'Pioneered'],
        'Achievement': ['Achieved', 'Exceeded', 'Surpassed', 'Delivered', 'Accomplished'],
        'Technical': ['Engineered', 'Architected', 'Developed', 'Implemented', 'Automated'],
        'Improvement': ['Optimized', 'Streamlined', 'Revamped', 'Transformed', 'Accelerated'],
        'Analysis': ['Analyzed', 'Evaluated', 'Assessed', 'Investigated', 'Forecasted'],
        'Communication': ['Presented', 'Collaborated', 'Negotiated', 'Facilitated', 'Authored']
    };
}
