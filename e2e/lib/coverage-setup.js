// Global setup when COVERAGE=1: drop raw coverage left over from an earlier run.
module.exports = () => require('./coverage').reset();
