
export const generateDeepSeekResponse = async (prompt: string) => {
    const apiKey = (process.env as any).DEEPSEEK_API_KEY;

    if (!apiKey) {
        return { text: "DeepSeek API Key missing.", sources: [] };
    }

    try {
        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    {
                        role: 'system',
                        content: `You are Tiger IA, the core intelligence of QOD (Quick Operations Dashboard). 
            Commands:
            - /list: List current projects.
            - /map: Triggers a visual architecture map.
            - /check: Performs a status check on services.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                stream: false
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message || "DeepSeek API Error");
        }

        return {
            text: data.choices[0].message.content,
            sources: []
        };
    } catch (error: any) {
        console.error("DeepSeek Gateway Error:", error);
        return { text: `DeepSeek Error: ${error.message}`, sources: [] };
    }
};
