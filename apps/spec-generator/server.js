
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const AdmZip = require('adm-zip');
const { generateProjectZip } = require('./src/aiService');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de multer pour l'upload de fichiers
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const fileFilter = (req, file, cb) => {
    // Autoriser les fichiers .md, .txt, .png et .zip
    if (file.originalname.toLowerCase().match(/\.(md|txt|png|zip)$/)) {
        cb(null, true);
    } else {
        cb(new Error('Seuls les fichiers .md, .txt, .png et .zip sont autorisés'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // Limite de 10 Mo pour les fichiers .zip
    }
});

app.use(cors());
app.use(bodyParser.json());
// Servir le client React
app.use(express.static(path.join(__dirname, 'client/dist')));
app.use(express.static(path.join(__dirname, 'public')));

// Route pour l'upload de fichiers .zip et génération basée sur le contenu
app.post('/api/upload-project', upload.single('projectZip'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Aucun fichier uploadé' });
        }

        // Vérifier que le fichier est bien un .zip
        if (!req.file.originalname.toLowerCase().endsWith('.zip')) {
            return res.status(400).json({ error: 'Seuls les fichiers .zip sont autorisés' });
        }

        // Extraire le contenu du fichier .zip
        const zip = new AdmZip(req.file.path);
        const extractedDir = path.join(__dirname, 'temp_extract', Date.now().toString());

        // Créer le répertoire d'extraction
        if (!fs.existsSync(extractedDir)) {
            fs.mkdirSync(extractedDir, { recursive: true });
        }

        zip.extractAllTo(extractedDir, true);

        // Lire et analyser les fichiers pertinents (.md, .txt)
        const relevantFilesContent = [];

        const walkSync = (dir) => {
            const files = fs.readdirSync(dir);

            files.forEach(file => {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);

                if (stat.isDirectory()) {
                    walkSync(filePath); // Parcourir récursivement les sous-dossiers
                } else if (file.toLowerCase().match(/\.(md|txt)$/)) {
                    // Lire le contenu des fichiers .md et .txt
                    const content = fs.readFileSync(filePath, 'utf8');
                    relevantFilesContent.push({
                        fileName: file,
                        content: content,
                        filePath: filePath
                    });
                }
            });
        };

        walkSync(extractedDir);

        // Supprimer le fichier .zip uploadé après extraction
        fs.unlinkSync(req.file.path);

        // Retourner les informations extraites
        res.json({
            message: 'Projet .zip uploadé et analysé avec succès',
            extractedFiles: relevantFilesContent,
            extractedDir: extractedDir
        });
    } catch (error) {
        console.error('Erreur d\'upload du projet .zip:', error);
        res.status(500).json({ error: 'Échec de l\'upload et de l\'analyse du projet .zip' });
    }
});

// Route pour la génération de projet avec fichiers additionnels
app.post('/api/generate-with-files', upload.fields([
    { name: 'files', maxCount: 10 }, // Pour les fichiers individuels
    { name: 'projectZip', maxCount: 1 } // Pour un fichier zip
]), async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        let additionalFilesContent = [];

        // Traiter les fichiers individuels uploadés (s'ils existent)
        if (req.files && req.files.files) {
            for (const file of req.files.files) {
                if (file.originalname.toLowerCase().match(/\.(md|txt)$/)) {
                    const content = fs.readFileSync(file.path, 'utf8');
                    additionalFilesContent.push({
                        fileName: file.originalname,
                        content: content
                    });

                    // Supprimer le fichier temporaire
                    fs.unlinkSync(file.path);
                } else if (file.originalname.toLowerCase().match(/\.(png)$/)) {
                    // Pour les images, on peut sauvegarder le chemin pour référence future
                    additionalFilesContent.push({
                        fileName: file.originalname,
                        filePath: file.path,
                        type: 'image'
                    });
                }
            }
        }

        // Traiter le fichier zip s'il a été uploadé
        if (req.files && req.files.projectZip && req.files.projectZip.length > 0) {
            const zipFile = req.files.projectZip[0];
            if (zipFile.originalname.toLowerCase().endsWith('.zip')) {
                const zip = new AdmZip(zipFile.path);
                const extractedDir = path.join(__dirname, 'temp_extract', Date.now().toString());

                if (!fs.existsSync(extractedDir)) {
                    fs.mkdirSync(extractedDir, { recursive: true });
                }

                zip.extractAllTo(extractedDir, true);

                const walkSync = (dir) => {
                    const files = fs.readdirSync(dir);

                    files.forEach(file => {
                        const filePath = path.join(dir, file);
                        const stat = fs.statSync(filePath);

                        if (stat.isDirectory()) {
                            walkSync(filePath);
                        } else if (file.toLowerCase().match(/\.(md|txt)$/)) {
                            const content = fs.readFileSync(filePath, 'utf8');
                            additionalFilesContent.push({
                                fileName: file,
                                content: content,
                                filePath: filePath
                            });
                        } else if (file.toLowerCase().match(/\.(png)$/)) {
                            additionalFilesContent.push({
                                fileName: file,
                                filePath: filePath,
                                type: 'image'
                            });
                        }
                    });
                };

                walkSync(extractedDir);

                // Supprimer le fichier zip après extraction
                fs.unlinkSync(zipFile.path);
            }
        }

        console.log(`Received prompt: ${prompt}`);
        console.log(`Additional files content count: ${additionalFilesContent.length}`);

        // Set headers for ZIP download
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="project-scaffold.zip"`);

        // Generate and stream the ZIP with additional files content
        await generateProjectZip(prompt, res, additionalFilesContent);

    } catch (error) {
        console.error('Generation error:', error);
        // If headers haven't been sent, send error JSON
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to generate project.' });
        } else {
            // If streaming started, we can't send JSON, just end response
            res.end();
        }
    }
});

// Ancienne route de génération (maintenue pour compatibilité)
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        console.log(`Received prompt: ${prompt}`);

        // Set headers for ZIP download
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="project-scaffold.zip"`);

        // Generate and stream the ZIP
        await generateProjectZip(prompt, res);

    } catch (error) {
        console.error('Generation error:', error);
        // If headers haven't been sent, send error JSON
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to generate project.' });
        } else {
            // If streaming started, we can't send JSON, just end response
            res.end();
        }
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
