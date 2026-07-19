const { generateProjectZip } = require('./src/aiService');
const fs = require('fs');

const prompt = "Crée un jeu de plateforme 2D avec un système d'inventaire et des quêtes, optimisé pour Windows, en utilisant SOLAR2D et LUA. Respecte strictement l'architecture Pentagon et le protocole Nexus.";

console.log("Starting manual generation...");
generateProjectZip(prompt)
    .then(zipBuffer => {
        fs.writeFileSync('project-aegis-solar2d-manual.zip', zipBuffer);
        console.log("Success! Project generated: project-aegis-solar2d-manual.zip");
        process.exit(0);
    })
    .catch(err => {
        console.error("Manual generation failed:", err);
        process.exit(1);
    });
