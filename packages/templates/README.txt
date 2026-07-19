# QOD - Quick Operations Dashboard

**Contrôlez TigerCliw depuis votre poche** 🚀📱

---

## 🎯 Qu'est-ce que QOD ?

**QOD** est une application mobile (Android/iOS) qui vous permet de **contrôler entièrement votre PC depuis votre téléphone**.

C'est un **clone mobile autonome d'OpenCliw** avec toutes ses fonctionnalités :
- 💬 Chat avec Tiger IA (DeepSeek, GPT-4, Claude, Gemini)
- 🚀 Lancer des projets à distance
- 🏗️ Créer de nouveaux projets
- 📂 Gérer vos projets
- 🎯 Utiliser les Skills MCP (YouTube, WhatsApp, etc.)

---

## ⚡ Installation Rapide (15 minutes)

### Prérequis

- **PC** : Windows avec Node.js 18+
- **Mobile** : Android 8.0+ ou iOS 13+

### Installation

```cmd
# 1. Cloner le projet
git clone https://github.com/votre-repo/qod.git
cd qod

# 2. Installer automatiquement
npm run setup

# 3. Démarrer le serveur
npm run start
```

### Connexion Mobile

1. Installer l'app QOD sur votre téléphone
2. Copier le token affiché lors du setup
3. Entrer l'URL du serveur et le token
4. ✅ Connecté !

**Guide complet** : Voir [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md)

---

## 📱 Fonctionnalités

### Chat Multi-LLM
- DeepSeek, GPT-4, Claude, Gemini
- Routage automatique
- Streaming des réponses

### Gestion de Projets
- `/list` - Lister projets
- `/stack` - Créer projet
- `/check` - Auditer projet
- `/map` - Carte Mermaid
- `/export` - Backup ZIP
- `lance [projet]` - Lancer projet

### Skills MCP
- YouTube (recherche, transcription)
- WhatsApp (envoi messages)
- Windows Commands
- Extensible

---

## 🌐 Modes de Connexion

### Local (WiFi)
```
URL : http://192.168.1.100:3100
```
- Latence ultra-faible
- Pas besoin d'Internet
- À la maison

### Distant (Internet)
```
URL : https://abc123.ngrok.io
```
- Accessible partout
- 4G/5G
- En déplacement

---

## 🏗️ Architecture

```
┌─────────────────┐
│  Mobile App     │  React Native
│  (Android/iOS)  │
└────────┬────────┘
         │ WebSocket
         ↓
┌─────────────────┐
│  QOD Gateway    │  Node.js + Express
│  (PC)           │
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌─────────┐ ┌──────────┐
│Services │ │ Skills   │
│         │ │ (MCP)    │
│-OpenClaw│ │-YouTube  │
│-Projects│ │-WhatsApp │
│-Config  │ │-Windows  │
└─────────┘ └──────────┘
```

---

## 📂 Structure du Projet

```
QOD/
├── mobile/              # App React Native
├── gateway/             # Backend Node.js
├── services/            # Services (OpenClaw, Projects, etc.)
├── skills/              # Skills MCP
├── shared/              # Code partagé
├── docs/                # Documentation
└── scripts/             # Scripts utilitaires
```

---

## 🚀 Commandes

### Développement

```cmd
# Démarrer tout (Gateway + Mobile)
npm run dev

# Démarrer Gateway uniquement
npm run dev:gateway

# Démarrer Mobile uniquement
npm run dev:mobile
```

### Production

```cmd
# Build Gateway
npm run build:gateway

# Build Mobile (Android)
npm run build:android

# Build Mobile (iOS)
npm run build:ios
```

---

## 📖 Documentation

- [Guide d'Installation](INSTALLATION_GUIDE.md)
- [Plan d'Implémentation](IMPLEMENTATION_PLAN.md)
- [Liste des Tâches](TASK.md)
- [Prompt du Projet](PROJECT_PROMPT.md)

---

## 🔧 Configuration

### Clés API

Éditer `.env` :
```env
DEEPSEEK_API_KEY=sk-votre_cle
OPENAI_API_KEY=sk-votre_cle
GEMINI_API_KEY=votre_cle
```

### Port du Serveur

Éditer `.env` :
```env
PORT=3100
```

---

## 🆘 Dépannage

### "Impossible de se connecter"
1. Vérifier que le serveur tourne
2. Vérifier le firewall (port 3100)
3. Vérifier l'IP et le port

### "Token invalide"
1. Régénérer : `npm run generate-token`
2. Copier le nouveau token dans l'app

### "Chat ne répond pas"
1. Vérifier les clés API dans `.env`
2. Redémarrer le serveur

**Guide complet** : Voir [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md)

---

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créer une branche (`git checkout -b feature/ma-feature`)
3. Commit (`git commit -m 'Ajout de ma feature'`)
4. Push (`git push origin feature/ma-feature`)
5. Ouvrir une Pull Request

---

## 📝 Licence

MIT License - Voir [LICENSE](LICENSE)

---

## 🌟 Roadmap

### v1.0 (MVP)
- [x] Gateway + Services
- [x] App mobile (Dashboard, Chat)
- [x] Connexion locale
- [x] Chat multi-LLM

### v1.1
- [ ] Gestion projets
- [ ] Création projets
- [ ] Skills (YouTube, WhatsApp)
- [ ] Connexion distante

### v1.2
- [ ] Notifications push
- [ ] Mode hors ligne
- [ ] Widgets Android

### v2.0
- [ ] Éditeur de code
- [ ] Terminal SSH
- [ ] Partage d'écran

---

## 📧 Contact

- **GitHub** : https://github.com/votre-repo/qod
- **Issues** : https://github.com/votre-repo/qod/issues
- **Discord** : https://discord.gg/qod

---

**QOD - L'OpenCliw dans votre poche** 🚀📱
