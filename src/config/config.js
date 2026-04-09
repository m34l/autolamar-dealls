require('dotenv').config();

module.exports = {
    dealls: {
        baseUrl: 'https://api.sejutacita.id/v1',
        bearerToken: process.env.DEALLS_BEARER_TOKEN,
        headers: {
            'accept': 'application/json, text/plain, */*',
            'content-type': 'application/json',
            'origin': 'https://dealls.com',
            'referer': 'https://dealls.com/',
            'user-agent': 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36',
            'x-client-app-name': 'Deall-Talent-Web',
            'x-client-app-version': '2.49.36'
        }
    },
    jobSearch: {
        keywords: process.env.JOB_KEYWORDS || 'Devops Engineer',
        maxPages: parseInt(process.env.MAX_PAGES) || 3,
        limit: 18,
        sortParam: 'mostRelevant',
        sortBy: 'asc'
    },
    autoApply: {
        maxApply: parseInt(process.env.MAX_APPLY) || 10,
        delayMs: parseInt(process.env.DELAY_MS) || 3000
    },
    personalInfo: {
        name: process.env.PERSONAL_NAME,
        phoneNumber: process.env.PERSONAL_PHONE,
        university: process.env.PERSONAL_UNIVERSITY,
        major: process.env.PERSONAL_MAJOR,
        cityId: parseInt(process.env.PERSONAL_CITY_ID) || 272
    },
    salaryExpectation: parseInt(process.env.SALARY_EXPECTATION) || 0,
    cvUrl: process.env.CV_URL,
    portfolios: JSON.parse(process.env.PORTFOLIOS || '[]'),
    workExperiences: JSON.parse(process.env.WORK_EXPERIENCES || '[]'),
    preScreening: {
        domicile: process.env.PS_DOMICILE || 'Tangerang',
        willingRelocate: process.env.PS_WILLING_RELOCATE || 'Yes',
        noticePeriod: process.env.PS_NOTICE_PERIOD || 'Immediately',
        noticePeriodDays: process.env.PS_NOTICE_PERIOD_DAYS || '0',
        currentSalary: process.env.PS_CURRENT_SALARY || '20000000',
        expectedSalary: process.env.PS_EXPECTED_SALARY || '20000000',
        gpa: process.env.PS_GPA || '3.90/4.00',
        marriageStatus: process.env.PS_MARRIAGE_STATUS || 'Single',
        earliestStart: process.env.PS_EARLIEST_START || 'Immediately',
        ambitiousLevel: process.env.PS_AMBITIOUS_LEVEL || '8',
        achievement: process.env.PS_ACHIEVEMENT || 'Led a major infrastructure project.',
        smoker: process.env.PS_SMOKER || 'No',
        layoff: process.env.PS_LAYOFF || 'No',
        merantau: process.env.PS_MERANTAU || 'Yes',
        yearsExperience: process.env.PS_YEARS_EXPERIENCE || '2',
        defaultShort: process.env.PS_DEFAULT_SHORT || 'Yes',
        defaultLong: process.env.PS_DEFAULT_LONG || 'I am a dedicated professional eager to contribute.'
    }
};