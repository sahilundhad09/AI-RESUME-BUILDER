// ============================================
// Storage Service — localStorage persistence
// ============================================

const STORAGE_KEY = 'resumekraft_data';
const PAYMENT_KEY = 'resumekraft_premium';

export function getDefaultData() {
    return {
        personal: {
            fullName: '',
            title: '',
            email: '',
            phone: '',
            linkedin: '',
            website: '',
            location: '',
            photo: ''
        },
        summary: '',
        experience: [
            {
                id: Date.now(),
                title: '',
                company: '',
                location: '',
                startDate: '',
                endDate: '',
                current: false,
                bullets: ['']
            }
        ],
        education: [
            {
                id: Date.now() + 1,
                type: 'university',
                degree: '',
                school: '',
                location: '',
                year: '',
                gpa: ''
            }
        ],
        skills: [],
        projects: [
            {
                id: Date.now() + 2,
                name: '',
                description: '',
                technologies: '',
                link: ''
            }
        ],
        certifications: [],
        languages: [],
        awards: [],
        selectedTemplate: 'classic'
    };
}

export function saveData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Failed to save data:', e);
    }
}

export function loadData() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            // Merge with defaults to handle new fields
            const defaults = getDefaultData();
            return {
                ...defaults,
                ...parsed,
                personal: { ...defaults.personal, ...parsed.personal }
            };
        }
    } catch (e) {
        console.warn('Failed to load data:', e);
    }
    return getDefaultData();
}

export function clearData() {
    localStorage.removeItem(STORAGE_KEY);
}

export function isPremium() {
    return localStorage.getItem(PAYMENT_KEY) === 'true';
}

export function setPremium(val) {
    localStorage.setItem(PAYMENT_KEY, val ? 'true' : 'false');
}
