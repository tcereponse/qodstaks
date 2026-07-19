
const OpenAI = require("openai");
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'spec-generator', '.env') });

const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: process.env.DEEPSEEK_API_KEY
});

async function generateDoc(type, context) {
    let prompt = "";
    switch (type) {
        case 'feature':
            prompt = `ACT AS: Senior Engineering Lead. Document this implemented feature: ${context}`;
            break;
        case 'sop':
            prompt = `ACT AS: Technical Architect. Create a SOP entry (Standard Operating Procedure) for this solution: ${context}`;
            break;
        case 'audit':
            prompt = `ACT AS: Quality Enforcer. Audit this code and update the TASK.md: ${context}`;
            break;
    }

    const response = await openai.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: "deepseek-chat",
    });
    return response.choices[0].message.content;
}

// CLI usage placeholder
const args = process.argv.slice(2);
if (args.length > 0) {
    console.log("NUCLEAR DOCUMENTATION PREPARER ACTIVATED...");
    // Logic to read files and generate doc...
}
