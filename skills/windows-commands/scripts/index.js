'use strict';

/**
 * 🐯 Windows Commands Skill Script
 * ================================================================
 * Permet à Tiger d'exécuter des commandes système Windows via webService.
 */

const { exec } = require('child_process');
const path = require('path');

/**
 * Exécute une commande shell et retourne le résultat.
 * @param {string} command 
 * @param {string} cwd 
 */
async function runCommand(command, cwd = process.cwd()) {
    return new Promise((resolve) => {
        exec(command, { cwd }, (error, stdout, stderr) => {
            resolve({
                success: !error,
                stdout: stdout?.trim() || '',
                stderr: stderr?.trim() || '',
                error: error ? error.message : null
            });
        });
    });
}

module.exports = {
    runCommand
};
