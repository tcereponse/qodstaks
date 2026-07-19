// TerminalPanel.tsx - Qodstaks
// Onglet/bouton terminal dédié pour modules avancés Tiger AI
import React, { useState } from 'react';
import DirectAIClient from '../../engine/direct-ai-client';
import ProjectContextManager from '../../engine/project-context-manager';
import GatewayLauncher from '../../engine/gateway-launcher';
import SkillsManager from '../../engine/skills-manager';
import KeyboardHandler from '../../engine/keyboard-handler';

export default function TerminalPanel() {
  const [output, setOutput] = useState<string>('');

  const handleDirectAI = async () => {
    const res = await DirectAIClient.call('openai', 'Hello Tiger!');
    setOutput(JSON.stringify(res, null, 2));
  };

  const handleScanProjects = () => {
    const res = ProjectContextManager.listProjects();
    setOutput('Projets détectés: ' + JSON.stringify(res));
  };

  const handleOpenProject = () => {
    const res = ProjectContextManager.scanAndOpenProject('E:/Qodstaks/projects/demo');
    setOutput('Projet ouvert: ' + JSON.stringify(res));
  };

  const handleStartServices = () => {
    GatewayLauncher.startAll();
    setOutput('Services démarrés (voir logs)');
  };

  const handleReloadSkills = () => {
    const res = SkillsManager.reloadSkills();
    setOutput('Skills rechargés: ' + JSON.stringify(res));
  };

  const handleSendKeyboard = () => {
    const res = KeyboardHandler.sendSequence('npm run dev\n');
    setOutput('Séquence clavier envoyée: ' + JSON.stringify(res));
  };

  return (
    <div style={{ padding: 16, background: '#181818', color: '#fff', borderRadius: 8 }}>
      <h3>🖥️ Terminal Avancé Tiger AI</h3>
      <button onClick={handleDirectAI}>Test Direct AI</button>
      <button onClick={handleScanProjects}>Scanner Projets</button>
      <button onClick={handleOpenProject}>Ouvrir Projet</button>
      <button onClick={handleStartServices}>Démarrer Services</button>
      <button onClick={handleReloadSkills}>Recharger Skills</button>
      <button onClick={handleSendKeyboard}>Envoyer Séquence Clavier</button>
      <pre style={{ marginTop: 16, background: '#222', padding: 8 }}>{output}</pre>
    </div>
  );
}
