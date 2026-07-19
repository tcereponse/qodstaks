# Installation Locale sur Windows pour Accéder aux Projets

## 🐛 Problème Actuel

Vous essayez de charger un projet depuis `E:\letgo` mais obtenez l'erreur :

```
Les chemins Windows (ex: E:\) ne sont pas accessibles depuis le serveur Linux actuel.
```

**Cause**: Le serveur Next.js tourne sur Linux, mais vos projets sont sur Windows.

## ✅ Solution: Installer l'Application Localement sur Windows

La meilleure solution est d'exécuter cette application directement sur votre machine Windows locale. Ainsi, vous pourrez accéder à tous vos projets sur tous vos disques (`E:\`, `C:\`, `D:\`, etc.).

---

## 📋 Prérequis Windows

### 1. Installer Node.js
- Téléchargez et installez Node.js LTS: https://nodejs.org/
- Vérifiez l'installation:
  ```cmd
  node --version
  npm --version
  ```

### 2. Installer Bun (optionnel, recommandé)
- Téléchargez Bun pour Windows: https://bun.sh/
- Ou utilisez npm/yarn à la place

### 3. Installer Git (optionnel)
- Téléchargez Git pour Windows: https://git-scm.com/
- Ou copiez simplement le dossier du projet

---

## 🚀 Méthode 1: Copier le Projet

### 1. Créer un dossier pour l'application

```cmd
# Ouvrir Command Prompt ou PowerShell
mkdir E:\sop-unblocker-app
cd E:\sop-unblocker-app
```

### 2. Copier les fichiers

Depuis l'actuel environnement Linux/Cloud, copiez tous les fichiers du projet vers `E:\sop-unblocker-app`.

Vous devez copier :
- ✅ `src/` - Code source
- ✅ `public/` - Fichiers statiques
- ✅ `prisma/` - Schéma de base de données
- ✅ `skills/` - Skills et intégrations
- ✅ `package.json` - Dépendances
- ✅ `tsconfig.json` - Configuration TypeScript
- ✅ `tailwind.config.ts` - Configuration Tailwind
- ✅ `next.config.ts` - Configuration Next.js
- ✅ `.env` - Variables d'environnement (si existant)

### 3. Installer les dépendances

```cmd
cd E:\sop-unblocker-app
npm install
```

Ou avec Bun:
```cmd
bun install
```

### 4. Configurer la base de données

Créez le dossier de base de données:
```cmd
mkdir db
```

Le fichier `db/custom.db` sera créé automatiquement lors du premier lancement.

### 5. Démarrer l'application

```cmd
# Avec npm
npm run dev

# Ou avec Bun
bun run dev
```

### 6. Accéder à l'application

Ouvrez votre navigateur et allez à:
```
http://localhost:3000
```

---

## 🔄 Méthode 2: Télécharger depuis Git (si disponible)

Si votre projet est sur un dépôt Git:

### 1. Cloner le dépôt

```cmd
git clone <votre-repo-url> E:\sop-unblocker-app
cd E:\sop-unblocker-app
```

### 2. Installer les dépendances

```cmd
npm install
```

### 3. Démarrer l'application

```cmd
npm run dev
```

---

## 📁 Utilisation sur Windows

### Charger votre projet depuis E:\

1. Ouvrez l'application sur `http://localhost:3000`
2. Cliquez sur **"Charger depuis le disque"**
3. Entrez: `E:\letgo`
4. Cliquez sur **"Ajouter"**

✅ Le projet sera maintenant détecté et ajouté !

### Autres exemples de chemins Windows

```cmd
# Projet sur E:
E:\letgo

# Projet sur C:
C:\Users\YourName\Projects\my-app

# Projet sur D:
D:\Dev\react-dashboard
```

---

## 🎯 Avantages de l'Installation Locale

### ✅ Accès Complet au Disque Dur

- Tous vos projets sur tous les disques (`C:\`, `D:\`, `E:\`, etc.)
- Aucune limitation de système de fichiers
- Accès direct rapide aux fichiers

### ✅ Pas de Limitation de Plateforme

- Exécution native sur Windows
- Pas de problèmes de compatibilité Linux/Windows
- Utilisation directe des chemins Windows

### ✅ Développement et Test Local

- Modifications en temps réel
- Redémarrage rapide
- Debuggage facile avec console Windows

---

## 🔧 Configuration Supplémentaire

### Variables d'Environnement

Créez un fichier `.env` dans le dossier du projet:

```env
# Base de données (SQLite par défaut)
DATABASE_URL="file:./db/custom.db"

# Supabase (optionnel, pour RAG cloud)
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_KEY="your-service-role-key"

# Modèle IA
AI_MODEL="gemini-2.0-flash-exp"
```

### Pare-feu Windows

Assurez-vous que le port 3000 est autorisé dans votre pare-feu Windows si vous voulez accéder à l'application depuis d'autres machines sur votre réseau.

### Démarrage Automatique

Pour démarrer l'application automatiquement au démarrage de Windows:

1. Créez un fichier `.bat`:
   ```bat
   @echo off
   cd E:\sop-unblocker-app
   npm run dev
   ```

2. Placez ce fichier dans le dossier `Startup` de Windows:
   ```
   C:\Users\YourName\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup
   ```

---

## 🚨 Résolution de Problèmes

### Problème: "node n'est pas reconnu"

**Solution**: Assurez-vous que Node.js est installé et que `node` est dans le PATH.

```cmd
node --version
```

Si cela ne fonctionne pas, réinstallez Node.js et ajoutez-le au PATH Windows.

### Problème: "Module not found"

**Solution**: Réinstallez les dépendances.

```cmd
cd E:\sop-unblocker-app
npm install
```

### Problème: "Le port 3000 est déjà utilisé"

**Solution**: Changez le port dans `package.json`:

```json
{
  "scripts": {
    "dev": "next dev -p 3001"
  }
}
```

Ou arrêtez l'application qui utilise le port 3000.

### Problème: "Erreur de base de données"

**Solution**: Supprimez et recréez le dossier `db`.

```cmd
rmdir /s /q db
mkdir db
npm run dev
```

---

## 📚 Ressources Utiles

- **Next.js Windows Setup**: https://nextjs.org/docs/getting-started/installation
- **Node.js Windows**: https://nodejs.org/
- **Bun Windows**: https://bun.sh/
- **Git for Windows**: https://git-scm.com/

---

## 🎉 Résumé

1. **Copiez** le projet vers un dossier Windows (ex: `E:\sop-unblocker-app`)
2. **Installez** les dépendances: `npm install`
3. **Démarrez** l'application: `npm run dev`
4. **Accédez** à `http://localhost:3000`
5. **Chargez** vos projets depuis `E:\letgo` ou n'importe où !

Une fois installé localement, vous pourrez accéder à tous vos projets Windows sans aucun problème ! 🚀

---

**Version**: 1.2.0
**Dernière mise à jour**: 2025-01-21
