const fs = require('fs');
const path = '/home/me/new cont/playwright-report/1770814874782/index.html';

try {
    const content = fs.readFileSync(path, 'utf8');

    const unexpectedMatch = content.match(/["']unexpected["']\s*:\s*(\d+)/);
    const expectedMatch = content.match(/["']expected["']\s*:\s*(\d+)/);
    const skippedMatch = content.match(/["']skipped["']\s*:\s*(\d+)/);
    const flakyMatch = content.match(/["']flaky["']\s*:\s*(\d+)/);

    if (unexpectedMatch) {
        console.log(`Unexpected: ${unexpectedMatch[1]}`);
        console.log(`Expected: ${expectedMatch ? expectedMatch[1] : 0}`);
        console.log(`Skipped: ${skippedMatch ? skippedMatch[1] : 0}`);
        console.log(`Flaky: ${flakyMatch ? flakyMatch[1] : 0}`);
    } else {
        console.log("Could not find simple stats regex match.");
     
    }

} catch (e) {
    console.error(e);
}
