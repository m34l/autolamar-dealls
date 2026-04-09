const axios = require('axios');
const config = require('../config/config');

class DeallsService {
    constructor() {
        this.baseUrl = config.dealls.baseUrl;
        this.headers = {
            ...config.dealls.headers,
            'authorization': `Bearer ${config.dealls.bearerToken}`
        };
    }

    /**
     * Search for jobs based on keywords
     * @param {string} keywords - Job search keywords
     * @param {number} page - Page number
     * @returns {Promise<Object>} - Job search results
     */
    async searchJobs(keywords, page = 1) {
        try {
            const params = {
                page,
                sortParam: config.jobSearch.sortParam,
                sortBy: config.jobSearch.sortBy,
                relatedSearch: keywords,
                boostTheBoostedJob: true,
                published: true,
                limit: config.jobSearch.limit,
                status: 'active',
                externalPlatformApplyUrlSet: null
            };

            const response = await axios.get(`${this.baseUrl}/explore-job/job`, {
                params,
                headers: this.headers
            });

            return response.data;
        } catch (error) {
            console.error('Error searching jobs:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Get job details by slug
     * @param {string} slug - Job slug
     * @returns {Promise<Object>} - Job details
     */
    async getJobDetailBySlug(slug) {
        try {
            const response = await axios.get(
                `${this.baseUrl}/job-portal/job/slug/${encodeURIComponent(slug)}`,
                {
                    params: { trId: 'view', guest: false },
                    headers: this.headers
                }
            );

            return response.data;
        } catch (error) {
            console.error(`Error getting job detail for slug ${slug}:`, error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Apply to a job
     * @param {string} jobId - Job ID to apply
     * @param {Array} preScreeningAnswers - Pre-screening answers
     * @returns {Promise<Object>} - Application result
     */
    async applyToJob(jobId, preScreeningAnswers = []) {
        try {
            const payload = {
                personalInformation: {
                    name: config.personalInfo.name,
                    phoneNumber: config.personalInfo.phoneNumber,
                    university: config.personalInfo.university,
                    major: config.personalInfo.major,
                    cityId: config.personalInfo.cityId
                },
                salaryExpectation: config.salaryExpectation,
                cvUrl: config.cvUrl,
                portfolios: config.portfolios,
                preScreeningAnswers,
                workExperiences: config.workExperiences
            };

            const response = await axios.post(
                `${this.baseUrl}/job-portal/job/${jobId}/apply`,
                payload,
                { headers: this.headers }
            );

            return response.data;
        } catch (error) {
            console.error(`Error applying to job ${jobId}:`, error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Filter jobs that are eligible to apply
     * @param {Array} jobs - Array of job objects
     * @returns {Array} - Filtered jobs
     */
    filterEligibleJobs(jobs) {
        return jobs.filter(job => 
            job.eligibleToApply === true && 
            job.applied === false &&
            job.externalPlatformApplyUrl === null
        );
    }
}

module.exports = DeallsService;
