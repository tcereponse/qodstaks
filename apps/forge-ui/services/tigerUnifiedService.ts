export interface TigerMessageRequest {
  message: string;
  projectPath?: string;
  projectContext?: {
    rootPath?: string;
    selectedFile?: string;
    selectedLanguage?: string;
    selectedFileSnippet?: string;
    treePreview?: string[];
    workMode?: 'dev' | 'architect' | 'plan';
    model?: string;
    systemPromptName?: string;
    attachments?: Array<{
      id: string;
      name: string;
      type: string;
      data: string;
      isImage: boolean;
    }>;
  };
}

function buildOfflineReply(message: string): string {
  const prompt = String(message || '').toLowerCase();

  if (/fonctionnalit|capabilit|que peux-tu|what can you do/.test(prompt)) {
    return [
      "Je suis en mode local (backend indisponible), mais je peux déjà t'aider sur :",
      "- Audit et analyse de projet",
      "- Plan de refactoring ciblé",
      "- Génération de micro-missions de modification",
      "- Guidance build/protocole Nucleus",
      "- Checklist conformité artefacts",
      "",
      "Dès que le backend revient, je repasse automatiquement en mode complet. 🐯"
    ].join('\n');
  }

  if (/bonjour|salut|hello|hi/.test(prompt)) {
    return "Salut 👋 Je suis Tiger. Le backend est momentanément indisponible, mais je reste opérationnel en mode local et je peux te guider immédiatement.";
  }

  return "Backend Tiger indisponible pour le moment. Je reste en mode local: envoie ta demande (audit, refactor, plan d'action) et je te réponds sans interruption. 🐯";
}

export async function askTigerUnified(request: TigerMessageRequest): Promise<string> {
  const payloadBody = JSON.stringify({
    message: request.message,
    projectPath: request.projectPath || '',
    projectContext: request.projectContext || {}
  });

  const endpoints = [
    '/api/chat',
    'http://localhost:18791/api/chat',
    'http://localhost:18789/api/chat',
    'http://localhost:3000/api/chat'
  ];
  let lastError: unknown = null;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadBody
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({ error: 'Tiger backend unavailable' }));
        lastError = new Error(errorPayload.error || `Tiger backend unavailable (${response.status})`);
        continue;
      }

      const data = await response.json();
      const reply = data.reply || data.response;
      if (reply && String(reply).trim()) {
        return String(reply);
      }
    } catch (err) {
      lastError = err;
    }
  }

  return buildOfflineReply(request.message);
}
