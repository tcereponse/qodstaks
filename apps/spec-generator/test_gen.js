
const { generateProjectZip } = require('./src/aiService');
const fs = require('fs');
const path = require('path');

async function test() {
    console.log("Starting test generation...");
    try {
        // Create a fake res object since we are not in Express
        const fakeRes = {
            on: () => { },
            once: () => { },
            emit: () => { },
            write: () => { },
            end: () => { },
            pipe: (dest) => {
                const zipPath = path.join(__dirname, 'test_project.zip');
                const writeStream = fs.createWriteStream(zipPath);
                dest.pipe(writeStream);
                writeStream.on('finish', () => {
                    console.log("Zip file created: " + zipPath);
                });
            }
        };

        await generateProjectZip("A high-performance trading platform with real-time charts using Pentagon architecture", null);
        console.log("Generation finished successfully!");
    } catch (error) {
        console.error("Test failed:", error);
    }
}

test();
