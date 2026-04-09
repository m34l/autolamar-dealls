const config = require('../config/config');
const DeallsService = require('./deallsService');
const { delay, log } = require('../utils/helpers');
const { generateAnswers } = require('../utils/preScreening');

class ApplicationService {
    constructor() {
        this.dealls = new DeallsService();
        this.appliedCount = 0;
    }

    /**
     * Main auto-apply flow
     */
    async run() {
        const { keywords, maxPages } = config.jobSearch;
        const { maxApply, delayMs } = config.autoApply;

        log(`🔍 Searching jobs with keyword: "${keywords}"`);
        log(`📋 Max pages: ${maxPages} | Max apply: ${maxApply} | Delay: ${delayMs}ms`);
        log('─'.repeat(60));

        let allEligibleJobs = [];

        // Step 1: Search and collect eligible jobs from all pages
        for (let page = 1; page <= maxPages; page++) {
            log(`\n📄 Fetching page ${page}...`);

            try {
                const result = await this.dealls.searchJobs(keywords, page);
                const jobs = result?.data?.docs || [];

                if (jobs.length === 0) {
                    log(`   No more jobs found on page ${page}. Stopping search.`);
                    break;
                }

                const eligible = this.dealls.filterEligibleJobs(jobs);
                log(`   Found ${jobs.length} jobs, ${eligible.length} eligible to apply`);

                allEligibleJobs.push(...eligible);

                const totalPages = result?.data?.totalPages || 1;
                if (page >= totalPages) {
                    log(`   Reached last page (${totalPages}).`);
                    break;
                }
            } catch (error) {
                log(`   ❌ Error fetching page ${page}: ${error.message}`);
            }

            await delay(1000);
        }

        log('\n' + '─'.repeat(60));
        log(`📊 Total eligible jobs found: ${allEligibleJobs.length}`);

        if (allEligibleJobs.length === 0) {
            log('⚠️  No eligible jobs to apply. Exiting.');
            return;
        }

        // Step 2: Apply to eligible jobs
        const jobsToApply = allEligibleJobs.slice(0, maxApply);
        log(`🚀 Applying to ${jobsToApply.length} jobs...\n`);

        let failedCount = 0;
        let skippedCount = 0;

        for (let i = 0; i < jobsToApply.length; i++) {
            const job = jobsToApply[i];
            log(`─`.repeat(60));
            log(`📌 [${i + 1}/${jobsToApply.length}] ${job.role}`);
            log(`   🏢 Company: ${job.company?.name || 'N/A'}`);
            log(`   📍 Location: ${job.city?.name || 'N/A'}`);
            log(`   💼 Type: ${job.employmentTypes?.join(', ') || 'N/A'}`);
            log(`   🆔 ID: ${job.id}`);

            try {
                // Get job detail first to extract preScreeningQuestions
                log(`   📖 Opening job detail...`);
                const detail = await this.dealls.getJobDetailBySlug(job.slug);
                const questions = detail?.data?.result?.preScreeningQuestions || [];
                
                // Generate pre-screening answers
                let preScreeningAnswers = [];
                if (questions.length > 0) {
                    log(`   📝 Answering ${questions.length} pre-screening questions...`);
                    preScreeningAnswers = generateAnswers(questions);
                }

                await delay(1000);

                // Apply
                log(`   📤 Submitting application...`);
                const result = await this.dealls.applyToJob(job.id, preScreeningAnswers);

                if (result?.code === 200) {
                    this.appliedCount++;
                    log(`   ✅ Applied successfully! Status: ${result.data?.result?.status || 'submitted'}`);
                } else {
                    failedCount++;
                    log(`   ⚠️  Unexpected response: ${JSON.stringify(result)}`);
                }
            } catch (error) {
                const errData = error.response?.data;
                const errMsg = errData?.messageId || errData?.message || error.message;
                
                if (errMsg === 'JOB_NOT_ACTIVE') {
                    skippedCount++;
                    log(`   ⏭️  Skipped: Job is no longer active`);
                } else if (errMsg === 'ALREADY_APPLIED') {
                    skippedCount++;
                    log(`   ⏭️  Skipped: Already applied to this job`);
                } else if (errMsg === 'INVALID_PRE_SCREENING_ANSWERS') {
                    failedCount++;
                    const badQ = errData?.data?.question?.title || 'unknown';
                    log(`   ❌ Failed: Invalid answer for "${badQ}"`);
                } else {
                    failedCount++;
                    log(`   ❌ Failed to apply: ${errMsg}`);
                }
            }

            log(`   ⏳ Waiting ${delayMs}ms before next apply...`);
            await delay(delayMs);
        }

        // Summary
        log('\n' + '═'.repeat(60));
        log(`🏁 Auto-apply completed!`);
        log(`   ✅ Successfully applied: ${this.appliedCount}`);
        log(`   ❌ Failed: ${failedCount}`);
        log(`   ⏭️  Skipped: ${skippedCount}`);
        log('═'.repeat(60));
    }
}

module.exports = ApplicationService;