// Global teardown when COVERAGE=1: merge every test's coverage of script.js and print the summary.
module.exports = () => console.log(require('./coverage').writeReport());
