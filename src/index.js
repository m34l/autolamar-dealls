const ApplicationService = require('./services/applicationService');

async function main() {
    console.log('═'.repeat(60));
    console.log('  🤖 Autolamar Dealls - Auto Apply Jobs');
    console.log('═'.repeat(60));

    const app = new ApplicationService();
    await app.run();
}

main().catch((error) => {
    console.error('Fatal error:', error.message);
    process.exit(1);
});