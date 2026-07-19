/**
 * @module VideoController
 * @description Gère les interactions bas niveau avec le DOM YouTube via l'extension.
 * @author Senior Engineer Agent
 */

class VideoController {
    /**
     * Génère le script d'injection pour une commande donnée.
     * @param {string} command - La commande (play, pause, seek, etc.)
     * @param {string|number} [value] - Valeur optionnelle (temps, index, id)
     * @returns {string} Le script JS à exécuter
     */
    static getCapabilities(command, value) {
        const DOM = {
            video: "document.querySelector('video')",
            nextBtn: "document.querySelector('.ytp-next-button')",
            results: "document.querySelectorAll('ytd-video-renderer a#thumbnail')"
        };

        const strategies = {
            'pause': `${DOM.video}.pause()`,
            'play': `${DOM.video}.play()`,
            'stop': `${DOM.video}.pause(); ${DOM.video}.currentTime = 0`,
            'mute': `${DOM.video}.muted = true`,
            'unmute': `${DOM.video}.muted = false`,

            'seek': () => {
                const time = parseInt(value, 10);
                if (isNaN(time)) throw new Error("Invalid seek time");
                return `${DOM.video}.currentTime = ${time}`;
            },

            'pick_result': () => {
                const idx = parseInt(value, 10) - 1;
                return `
                    var list = ${DOM.results};
                    if(list[${idx}]) { 
                        list[${idx}].click();
                        console.log('Video Engineering: Picked result ${idx + 1}');
                    } else {
                        throw new Error('Video index ${idx + 1} out of bounds');
                    }
                `;
            },

            'get_transcript': () => {
                // Stratégie avancée d'extraction de transcription
                return `
                    (function() {
                        // 1. Chercher le bouton "Show Transcript"
                        const btn = document.querySelector('button[aria-label="Show transcript"]') || 
                                   document.querySelector('ytd-text-inline-expander'); // Fallback
                        
                        if (btn) btn.click();
                        
                        // 2. Attendre et extraire (simulation asynchrone pour l'IA)
                        setTimeout(() => {
                            const lines = document.querySelectorAll('ytd-transcript-segment-renderer');
                            if(lines.length > 0) {
                                const fullText = Array.from(lines).map(l => l.innerText).join(' ');
                                console.log("TRANSCRIPT_EXTRACTION_SUCCESS:" + fullText.substring(0, 50) + "...");
                                // Note: L'agent devra lire le DOM après ça
                            } else {
                                console.error("TRANSCRIPT_NOT_FOUND");
                            }
                        }, 1000);
                    })();
                `;
            }
        };

        const strategy = strategies[command];
        if (typeof strategy === 'function') return strategy();
        return strategy || null;
    }
}

module.exports = VideoController;
