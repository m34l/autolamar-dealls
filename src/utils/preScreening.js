const config = require('../config/config');

/**
 * Keyword-to-answer mapping for pre-screening questions.
 * Matches question title keywords to appropriate answers.
 */
const KEYWORD_ANSWER_MAP = [
    // Location / domicile
    { keywords: ['domicile', 'domisili', 'where do you live', 'current location', 'lokasi'], answer: () => config.preScreening.domicile },
    // Willingness to work on-site / relocate
    { keywords: ['willing', 'bersedia', 'are you ok', 'understand that this is'], answer: () => config.preScreening.willingRelocate },
    // Notice period
    { keywords: ['notice period'], answer: () => config.preScreening.noticePeriod },
    // Earliest start
    { keywords: ['earliest', 'when can you start', 'kapan bisa mulai', 'start date'], answer: () => config.preScreening.earliestStart },
    // Current salary
    { keywords: ['current salary', 'last salary', 'gaji saat ini', 'gaji terakhir'], answer: () => config.preScreening.currentSalary },
    // Expected salary
    { keywords: ['expected salary', 'salary expectation', 'gaji yang diharapkan', 'monthly salary'], answer: () => config.preScreening.expectedSalary },
    // GPA / IPK
    { keywords: ['gpa', 'ipk'], answer: () => config.preScreening.gpa },
    // Marriage status
    { keywords: ['marriage', 'marital', 'status pernikahan', 'menikah'], answer: () => config.preScreening.marriageStatus },
    // Ambitious level
    { keywords: ['ambitious', 'ambisi'], answer: () => config.preScreening.ambitiousLevel },
    // Achievement
    { keywords: ['achievement', 'pencapaian', 'accomplish', 'proud of', 'favorite'], answer: () => config.preScreening.achievement },
    // Smoker
    { keywords: ['smok', 'rokok', 'merokok', 'cigarette', 'cigar'], answer: () => config.preScreening.smoker },
    // Layoff
    { keywords: ['layoff', 'laid off', 'phk', 'terminated'], answer: () => config.preScreening.layoff },
    // Merantau / ngekos
    { keywords: ['merantau', 'ngekos', 'kos'], answer: () => config.preScreening.merantau },
    // Years of experience
    { keywords: ['years of experience', 'tahun pengalaman', 'how many years', 'how long have you'], answer: () => config.preScreening.yearsExperience },
];

/**
 * Find answer text for a question based on keyword matching
 */
function findAnswerForQuestion(title) {
    const lowerTitle = title.toLowerCase();
    for (const mapping of KEYWORD_ANSWER_MAP) {
        if (mapping.keywords.some(kw => lowerTitle.includes(kw))) {
            return mapping.answer();
        }
    }
    return null;
}

/**
 * Select the best option from radio/checkbox options
 * Tries to match the answer text, otherwise picks the first positive option
 */
function selectBestOption(options, preferredAnswer) {
    if (!options || options.length === 0) return [];

    const lower = (preferredAnswer || '').toLowerCase();

    // Try exact-ish match
    for (const opt of options) {
        const optVal = opt.value.toLowerCase();
        if (optVal.includes(lower) || lower.includes(optVal)) {
            return [opt.id];
        }
    }

    // For single-option checkboxes (acknowledgments), always select it
    if (options.length === 1) {
        return [options[0].id];
    }

    // For yes/no questions, prefer "Yes"
    const yesOpt = options.find(o => o.value.toLowerCase().startsWith('yes'));
    if (yesOpt) return [yesOpt.id];

    // For marriage status, prefer single
    const singleOpt = options.find(o => o.value.toLowerCase().includes('single'));
    if (singleOpt) return [singleOpt.id];

    // For "No (Not recommended)" type, prefer the positive option
    const noNotRecommended = options.find(o => o.value.toLowerCase().includes('not recommended'));
    if (noNotRecommended) {
        const other = options.find(o => o.id !== noNotRecommended.id);
        if (other) return [other.id];
    }

    // Fallback: first option
    return [options[0].id];
}

/**
 * Questions whose API type should be overridden.
 * GPA/IPK comes as 'numeric' from the API but the server expects 'shortText' with format like "3.90/4.00"
 */
const TYPE_OVERRIDES = {
    'gpa': 'shortText',
    'ipk': 'shortText',
};

/**
 * Check if a question title matches any override keyword
 */
function getTypeOverride(title) {
    const lower = title.toLowerCase();
    for (const [keyword, overrideType] of Object.entries(TYPE_OVERRIDES)) {
        if (lower.includes(keyword)) return overrideType;
    }
    return null;
}

/**
 * Generate pre-screening answers for a list of questions
 * @param {Array} questions - preScreeningQuestions from job detail
 * @returns {Array} - formatted answers for the apply payload
 */
function generateAnswers(questions) {
    if (!questions || questions.length === 0) return [];

    return questions.map(q => {
        const matchedAnswer = findAnswerForQuestion(q.title);
        const typeOverride = getTypeOverride(q.title);
        const effectiveType = typeOverride || q.type;
        const answer = { questionId: q.id, type: effectiveType };

        switch (effectiveType) {
            case 'radio': {
                const options = q.radio?.options || [];
                const selected = selectBestOption(options, matchedAnswer);
                answer.answer = selected[0] || options[0]?.id;
                break;
            }
            case 'checkbox': {
                const options = q.checkbox?.options || [];
                answer.answer = selectBestOption(options, matchedAnswer);
                break;
            }
            case 'numeric': {
                let numVal = matchedAnswer || '0';
                const parsed = parseFloat(numVal);
                // If matched answer is not a number (e.g. "Immediately"), use numeric-specific defaults
                if (isNaN(parsed)) {
                    const lower = q.title.toLowerCase();
                    if (lower.includes('notice period')) answer.answer = parseFloat(config.preScreening.noticePeriodDays) || 0;
                    else if (lower.includes('salary')) answer.answer = parseFloat(config.preScreening.expectedSalary) || 0;
                    else answer.answer = 0;
                } else {
                    answer.answer = parsed;
                }
                break;
            }
            case 'longText': {
                answer.answer = matchedAnswer || config.preScreening.defaultLong;
                break;
            }
            case 'shortText':
            default: {
                answer.answer = matchedAnswer || config.preScreening.defaultShort;
                break;
            }
        }

        return answer;
    });
}

module.exports = { generateAnswers };
