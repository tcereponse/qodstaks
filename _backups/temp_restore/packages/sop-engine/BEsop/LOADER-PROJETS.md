# Charger un Projet depuis le Disque Dur

## ✅ Nouvelle Fonctionnalité

Vous pouvez maintenant charger manuellement n'importe quel projet depuis votre disque dur dans le système SOP Unblocker.

## 🚀 Comment Utiliser

### Option 1: Via l'Interface Web

1. **Cliquez sur le bouton "Charger depuis le disque"** dans l'en-tête de l'application
2. **Entrez le chemin complet** vers votre projet :
   ```
   /home/user/projets/mon-projet
   ```
   ou
   ```
   /Users/username/Projects/my-project
   ```
   ou
   ```
   E:/Projets/MonProjet
   ```
3. **Appuyez sur "Ajouter"** ou sur la touche Entrée
4. **Le projet sera automatiquement** :
   - Analysé et détecté (Expo, React, Electron, Node/TS)
   - Ajouté à la base de données
   - Affiché dans la liste des projets

### Option 2: Via l'API Directement

```bash
curl -X POST http://localhost:3000/api/projects/scan-single \
  -H "Content-Type: application/json" \
  -d '{"path":"/chemin/vers/votre/projet"}'
```

## 📁 Formats de Projets Supportés

Le système détecte automatiquement :

| Type | Description | Détection |
|------|-------------|-----------|
| **Expo** | Projet React Native avec Expo | `app.json`, `app.config.*`, dépendance `expo` |
| **React Web** | Application web React | Dépendances `react` et `react-dom` |
| **Electron** | Application de bureau Electron | Dépendance `electron` |
| **Node/TS** | Projet Node.js TypeScript | `tsconfig.json` |
| **Unknown** | Autre projet avec package.json | présence de `package.json` |

## 🔍 Exemples de Chemins

### Linux / macOS
```bash
/home/user/Dev/mon-app
/Users/username/Projects/my-project
~/dev/react-app
```

### Windows
```bash
C:/Users/Username/Projects/MyProject
E:/Dev/ExpoApp
```

### Chemins Relatifs (non recommandé)
```bash
./mon-projet
../projets/app
```

## ⚠️ Conditions d'Utilisation

Le dossier doit contenir :
- ✅ Un fichier `package.json` valide
- ✅ Des scripts npm/pnpm (optionnel mais recommandé)

Le système vérifiera automatiquement :
- ✅ La présence de `tsconfig.json`
- ✅ La présence de fichiers de configuration Expo (`app.json`, etc.)
- ✅ Les dépendances principales (react, expo, electron, etc.)

## 🎯 Après le Chargement

Une fois le projet ajouté :

1. **Il apparaît dans la liste** des projets
2. **Vous pouvez cliquer sur "Diagnose"** pour lancer le pipeline de déblocage
3. **Les SOP seront générés automatiquement** si des erreurs sont détectées

## 🚨 Gestion des Erreurs

### Erreur: "Le dossier spécifié n'existe pas"
- Vérifiez le chemin
- Assurez-vous que vous avez les permissions de lecture

### Erreur: "Aucun fichier package.json trouvé"
- Le dossier doit contenir un fichier `package.json`
- Vérifiez que vous pointez vers la racine du projet

### Erreur: "Permission refusée"
- Le dossier nécessite des droits d'administration
- Sur Linux/macOS, essayez avec `sudo` si nécessaire

## 📝 Exemples d'Utilisation

### Charger un projet React
```
Chemin: /home/user/Projects/react-dashboard
```

### Charger un projet Expo
```
Chemin: /home/user/Dev/expo-app
```

### Charger un projet Electron
```
Chemin: /home/user/Dev/electron-app
```

### Charger un projet Node.js
```
Chemin: /home/user/Dev/node-api
```

## 🔄 Scanner Automatique

Vous pouvez toujours utiliser le bouton **"Scan Projects"** pour scanner automatiquement :
- Le répertoire de travail actuel
- Les sous-dossiers (jusqu'à 4 niveaux de profondeur)
- Les projets nouvellement détectés seront ajoutés automatiquement

## 🎉 Exemple Complet

1. Cliquez sur "Charger depuis le disque"
2. Entrez: `/home/user/Dev/mon-app`
3. Cliquez sur "Ajouter"
4. Le projet apparaît dans la liste
5. Cliquez sur "Diagnose" pour analyser le projet

---

**Version**: 1.1.0
**Dernière mise à jour**: 2025-01-21
