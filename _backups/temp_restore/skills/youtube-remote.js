/**
 * SKILL YOUTUBE REMOTE (TÉLÉCOMMANDE AVANCÉE)
 * ===========================================
 * Contrôle total: Play, Pause, Seek (Temps), et Sélection de résultats.
 */

const tool = {
    name: 'youtube-remote',
    description: 'Advanced YouTube control. Use this to pause, play, seek to specific time, or pick a video from search results.',
    parameters: {
        type: 'object',
        properties: {
            command: {
                type: 'string',
                enum: ['pause', 'play', 'stop', 'mute', 'unmute', 'next', 'loop', 'change_video', 'seek', 'pick_result'],
                description: 'The action to perform.'
            },
            value: {
                type: 'string',
                description: 'Usage depends on command:\n- change_video: Video ID or URL\n- seek: Time in seconds (e.g., "120" for 2 mins, "0" for start)\n- pick_result: The number of the video (e.g., "1" for 1st video, "2" for 2nd)'
            }
        },
        required: ['command']
    },
    execute: async ({ command, value }) => {
        // Scripts JS à injecter dans l'onglet
        const scripts = {
            'pause': `document.querySelector('video').pause();`,
            'play': `document.querySelector('video').play();`,
            'stop': `document.querySelector('video').pause(); document.querySelector('video').currentTime = 0;`,
            'mute': `document.querySelector('video').muted = true;`,
            'unmute': `document.querySelector('video').muted = false;`,
            'next': `document.querySelector('.ytp-next-button').click();`,
            'loop': `document.querySelector('video').loop = !document.querySelector('video').loop; console.log('Loop toggled');`
        };

        // --- COMMANDE: SEEK (Aller à un moment précis) ---
        if (command === 'seek') {
            const seconds = parseInt(value, 10);
            if (isNaN(seconds)) return "Error: Seek value must be a number (seconds).";

            return `INSTRUCTION FOR AGENT:
1. Focus YouTube tab.
2. Execute JS: document.querySelector('video').currentTime = ${seconds};`;
        }

        // --- COMMANDE: PICK RESULT (Choisir une vidéo dans la liste) ---
        if (command === 'pick_result') {
            const index = parseInt(value, 10) - 1; // 1er = index 0
            if (isNaN(index) || index < 0) return "Error: Invalid video number.";

            // Script complexe pour trouver la vidéo dans la liste de recherche
            const pickScript = `
                var videos = document.querySelectorAll('ytd-video-renderer a#thumbnail');
                if (videos.length > ${index}) {
                    videos[${index}].click();
                    console.log('Clicked video #${index + 1}');
                } else {
                    console.error('Video #${index + 1} not found in results');
                    alert('Video #${index + 1} not found on this page!');
                }
            `;

            return `INSTRUCTION FOR AGENT:
1. Ensure you are on a YouTube Search page.
2. Execute this JS to click result #${index + 1}:
${pickScript}`;
        }

        // --- COMMANDE: CHANGE VIDEO (URL directe) ---
        if (command === 'change_video') {
            if (!value) return "Error: Missing video ID/URL.";
            let cleanId = value;
            if (value.includes('v=')) cleanId = value.split('v=')[1].split('&')[0];
            else if (value.includes('youtu.be/')) cleanId = value.split('youtu.be/')[1].split('?')[0];

            return `INSTRUCTION FOR AGENT:
1. Focus YouTube tab.
2. Navigate current tab to: "https://www.youtube.com/watch?v=${cleanId}"`;
        }

        // --- COMMANDES SIMPLES ---
        const js = scripts[command];
        if (js) {
            return `INSTRUCTION FOR AGENT:
1. Focus YouTube tab.
2. Execute JS: ${js}`;
        }

        return "Unknown command.";
    }
};

module.exports = tool;
