try {
    const { DirectAIClient } = require('./engine/direct-ai-client.js');
    const client = new DirectAIClient();
    console.log("✅ DirectAIClient imported and instantiated!");
    console.log("Providers available:", client.getAvailableProviders());
} catch (e) {
    console.error("❌ DirectAIClient CRASH:");
    console.error(e.message);
    console.error(e.stack);
}
