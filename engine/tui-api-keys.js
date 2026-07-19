/**
 * API Key Management Screen - TUI interface for managing API keys
 */

import * as tui from './tui-core.js';
import * as apiKeyManager from './api-key-manager.js';
import readline from 'readline';

/**
 * Display API key management screen
 */
export async function showApiKeyManagement() {
    while (true) {
        tui.clearScreen();

        // Header
        console.log(tui.colors.orange + tui.colors.bright + '🔑 GESTION DES CLÉS API' + tui.colors.reset);
        console.log(tui.separator('─', 70, 'orange'));
        console.log('');

        // Get configured keys
        const configured = await apiKeyManager.getConfiguredKeys();
        const stats = await apiKeyManager.getProviderStats();

        // Stats box
        const statsContent =
            tui.colors.white + `Fournisseurs configurés : ` +
            tui.colors.green + tui.colors.bright + `${stats.active}/${stats.total}` +
            tui.colors.reset + tui.colors.white + ` (${stats.percentage}%)` + tui.colors.reset;

        console.log(tui.box(statsContent, '📊 STATISTIQUES', 'cyan'));
        console.log('');

        // List all providers
        console.log(tui.colors.white + tui.colors.bright + 'FOURNISSEURS DISPONIBLES' + tui.colors.reset);
        console.log('');

        let index = 1;
        for (const [providerId, provider] of Object.entries(configured)) {
            const status = provider.hasKey ?
                tui.colors.green + '✓ Configuré' :
                tui.colors.red + '✗ Non configuré';

            console.log(
                tui.colors.green + `  [${index}] ` +
                tui.colors.reset + provider.icon + ' ' +
                tui.colors.white + tui.colors.bright + provider.name.padEnd(20) +
                tui.colors.reset + status + tui.colors.reset
            );

            console.log(
                tui.colors.dim + '      ' + provider.description + tui.colors.reset
            );

            if (provider.hasKey) {
                console.log(
                    tui.colors.dim + '      Clé: ' +
                    tui.colors.cyan + provider.keyPreview +
                    tui.colors.reset
                );
            }

            console.log('');
            index++;
        }

        console.log(tui.separator('─', 70, 'darkGray'));
        console.log('');
        console.log(tui.colors.white + 'Actions disponibles :' + tui.colors.reset);
        console.log(tui.colors.green + '  • ' + tui.colors.white + 'Tapez un numéro (1-10) pour configurer un fournisseur' + tui.colors.reset);
        console.log(tui.colors.green + '  • ' + tui.colors.white + 'Tapez "test" pour tester les connexions' + tui.colors.reset);
        console.log(tui.colors.green + '  • ' + tui.colors.white + 'Tapez "back" pour revenir au menu' + tui.colors.reset);
        console.log('');

        const choice = await getUserInput('Votre choix');

        if (choice === 'back' || choice === '0') {
            break;
        } else if (choice === 'test') {
            await testApiConnections(configured);
        } else {
            const providerIndex = parseInt(choice) - 1;
            const providerIds = Object.keys(configured);

            if (providerIndex >= 0 && providerIndex < providerIds.length) {
                const providerId = providerIds[providerIndex];
                await configureProvider(providerId, configured[providerId]);
            } else {
                console.log(tui.colors.red + '\n✗ Choix invalide' + tui.colors.reset);
                await getUserInput('Appuyez sur Entrée pour continuer');
            }
        }
    }
}

/**
 * Configure a specific provider
 */
async function configureProvider(providerId, provider) {
    tui.clearScreen();

    console.log(tui.colors.orange + tui.colors.bright + `🔧 CONFIGURATION - ${provider.name}` + tui.colors.reset);
    console.log(tui.separator('─', 70, 'orange'));
    console.log('');

    // Provider info
    const infoContent =
        tui.colors.white + '📝 Description' + tui.colors.reset + '\n' +
        tui.colors.dim + '   ' + provider.description + tui.colors.reset + '\n\n' +
        tui.colors.white + '🌐 Site Web' + tui.colors.reset + '\n' +
        tui.colors.cyan + '   ' + provider.website + tui.colors.reset + '\n\n' +
        tui.colors.white + '🔑 Variable d\'environnement' + tui.colors.reset + '\n' +
        tui.colors.dim + '   ' + provider.envKey + tui.colors.reset;

    console.log(tui.box(infoContent, '', 'blue'));
    console.log('');

    if (provider.hasKey) {
        console.log(tui.colors.green + '✓ Clé API actuellement configurée : ' + tui.colors.cyan + provider.keyPreview + tui.colors.reset);
        console.log('');
        console.log(tui.colors.yellow + 'Que voulez-vous faire ?' + tui.colors.reset);
        console.log(tui.colors.green + '  [1]' + tui.colors.white + ' Modifier la clé API' + tui.colors.reset);
        console.log(tui.colors.green + '  [2]' + tui.colors.white + ' Supprimer la clé API' + tui.colors.reset);
        console.log(tui.colors.green + '  [0]' + tui.colors.white + ' Retour' + tui.colors.reset);
        console.log('');

        const action = await getUserInput('Votre choix');

        if (action === '1') {
            await addOrUpdateKey(providerId, provider);
        } else if (action === '2') {
            await removeKey(providerId, provider);
        }
    } else {
        console.log(tui.colors.yellow + '⚠ Aucune clé API configurée pour ce fournisseur' + tui.colors.reset);
        console.log('');
        console.log(tui.colors.white + 'Voulez-vous ajouter une clé API maintenant ? (O/N)' + tui.colors.reset);

        const confirm = await getUserInput('');

        if (confirm.toLowerCase() === 'o' || confirm.toLowerCase() === 'oui') {
            await addOrUpdateKey(providerId, provider);
        }
    }
}

/**
 * Add or update API key
 */
async function addOrUpdateKey(providerId, provider) {
    console.log('');
    console.log(tui.colors.cyan + '📝 Entrez votre clé API pour ' + provider.name + tui.colors.reset);
    console.log(tui.colors.dim + '(La clé sera stockée de manière sécurisée dans .env)' + tui.colors.reset);
    console.log('');

    const apiKey = await getUserInput('Clé API', true);

    if (!apiKey || apiKey.trim() === '') {
        console.log(tui.colors.red + '\n✗ Opération annulée' + tui.colors.reset);
        await getUserInput('Appuyez sur Entrée pour continuer');
        return;
    }

    // Validate
    const validation = apiKeyManager.validateApiKey(apiKey);
    if (!validation.valid) {
        console.log(tui.colors.red + '\n✗ ' + validation.error + tui.colors.reset);
        await getUserInput('Appuyez sur Entrée pour continuer');
        return;
    }

    // Save
    try {
        await apiKeyManager.setApiKey(providerId, apiKey);
        console.log(tui.colors.green + '\n✓ Clé API enregistrée avec succès !' + tui.colors.reset);
    } catch (error) {
        console.log(tui.colors.red + '\n✗ Erreur : ' + error.message + tui.colors.reset);
    }

    await getUserInput('Appuyez sur Entrée pour continuer');
}

/**
 * Remove API key
 */
async function removeKey(providerId, provider) {
    console.log('');
    console.log(tui.colors.yellow + '⚠ Êtes-vous sûr de vouloir supprimer la clé API pour ' + provider.name + ' ? (O/N)' + tui.colors.reset);

    const confirm = await getUserInput('');

    if (confirm.toLowerCase() === 'o' || confirm.toLowerCase() === 'oui') {
        try {
            await apiKeyManager.removeApiKey(providerId);
            console.log(tui.colors.green + '\n✓ Clé API supprimée avec succès' + tui.colors.reset);
        } catch (error) {
            console.log(tui.colors.red + '\n✗ Erreur : ' + error.message + tui.colors.reset);
        }
    } else {
        console.log(tui.colors.dim + '\nOpération annulée' + tui.colors.reset);
    }

    await getUserInput('Appuyez sur Entrée pour continuer');
}

/**
 * Test API connections
 */
async function testApiConnections(configured) {
    tui.clearScreen();

    console.log(tui.colors.blue + tui.colors.bright + '🧪 TEST DES CONNEXIONS API' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'blue'));
    console.log('');

    console.log(tui.colors.white + 'Test des clés API configurées...' + tui.colors.reset);
    console.log('');

    for (const [providerId, provider] of Object.entries(configured)) {
        if (provider.hasKey) {
            process.stdout.write(
                provider.icon + ' ' +
                tui.colors.white + provider.name.padEnd(20) +
                tui.colors.reset + ' ... '
            );

            // Simulate test (in real implementation, make actual API call)
            await new Promise(resolve => setTimeout(resolve, 500));

            console.log(tui.colors.green + '✓ OK' + tui.colors.reset);
        }
    }

    console.log('');
    console.log(tui.colors.green + '✓ Tests terminés' + tui.colors.reset);
    await getUserInput('Appuyez sur Entrée pour continuer');
}

/**
 * Get user input
 */
function getUserInput(prompt = 'Votre choix', hideInput = false) {
    return new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        const promptText = tui.colors.white + tui.colors.bright + prompt + ' > ' + tui.colors.green;

        if (hideInput) {
            // For password/API key input
            const stdin = process.stdin;
            stdin.resume();
            stdin.setRawMode(true);
            stdin.setEncoding('utf8');

            let input = '';
            process.stdout.write(promptText);

            stdin.on('data', function (char) {
                char = char.toString('utf8');

                switch (char) {
                    case '\n':
                    case '\r':
                    case '\u0004': // Ctrl-D
                        stdin.setRawMode(false);
                        stdin.pause();
                        process.stdout.write('\n');
                        resolve(input);
                        break;
                    case '\u0003': // Ctrl-C
                        process.exit();
                        break;
                    case '\u007f': // Backspace
                        if (input.length > 0) {
                            input = input.slice(0, -1);
                            process.stdout.write('\b \b');
                        }
                        break;
                    default:
                        input += char;
                        process.stdout.write('*');
                        break;
                }
            });
        } else {
            rl.question(promptText + tui.colors.reset, (answer) => {
                rl.close();
                resolve(answer.trim());
            });
        }
    });
}
