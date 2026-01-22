const { spawn } = require('child_process');
const axios = require('axios');

const config = {
    targetUrl: 'http://jacob.hidencloud.com:24600',
    checkIntervalMs: 60 * 1000,
    runDurationMs: 10 * 60 * 1000
};

let child = null;
let isRunning = false;

async function checkAndRun() {
    try {
        console.log(`Checking status from ${config.targetUrl} at ${new Date().toLocaleTimeString()}`);
        
        const response = await axios.get(config.targetUrl);
        const data = response.data;

        if (data.close === true && !isRunning) {
            startScript();
        } else if (data.close === false) {
            console.log("Status is false. Waiting for next check...");
        } else if (isRunning) {
            console.log("Status is true but script is already running.");
        }

    } catch (error) {
        console.error(`Error checking status: ${error.message}`);
    }
}

function startScript() {
    isRunning = true;
    console.log(`Condition met! Starting all2.js at ${new Date().toLocaleTimeString()}`);

    child = spawn('node', ['all2.js'], {
        stdio: 'inherit'
    });

    setTimeout(() => {
        if (child) {
            console.log(`Time limit reached. Killing all2.js at ${new Date().toLocaleTimeString()}`);
            child.kill();
            child = null;
        }
        isRunning = false;
    }, config.runDurationMs);
}

checkAndRun();
setInterval(checkAndRun, config.checkIntervalMs);