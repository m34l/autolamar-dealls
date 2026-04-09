module.exports = {
    delay: function(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    log: function(message) {
        const timestamp = new Date().toLocaleTimeString('id-ID');
        console.log(`[${timestamp}] ${message}`);
    },

    validateEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    },

    formatDate: function(date) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(date).toLocaleDateString(undefined, options);
    }
};