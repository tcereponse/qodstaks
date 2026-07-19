# 📦 Installation Rapide sur Windows

## 🎯 Option Rapide: Copier + Installer (5 minutes)

### Étape 1: Copier le Projet vers Windows

Depuis l'interface web actuelle (ou depuis votre système de fichiers), copiez tout le contenu du projet vers un dossier sur votre machine Windows :

```
E:\sop-unblocker-app\
```

Vous devez copier TOUS ces fichiers/dossiers :
- ✅ `src/` - Tout le code source
- ✅ `public/` - Fichiers statiques
- ✅ `prisma/` - Schéma de base de données
- ✅ `skills/` - Skills et intégrations
- ✅ `package.json` - Dépendances
- ✅ `package-lock.json` - Verrouillage des dépendances
- ✅ `tsconfig.json` - Configuration TypeScript
- ✅ `tailwind.config.ts` - Configuration Tailwind
- ✅ `next.config.ts` - Configuration Next.js
- ✅ `postcss.config.mjs` - Configuration PostCSS
- ✅ `components.json` - Configuration shadcn/ui
- ✅ `eslint.config.mjs` - Configuration ESLint
- ✅ `.env` - Variables d'environnement (si existant)
- ✅ `install.bat` - Script d'installation rapide

### Étape 2: Exécuter le Script d'Installation

Ouvrez une **Invite de Commandes** ou **PowerShell** en tant qu'administrateur sur Windows :

```cmd
cd E:\sop-unblocker-app
install.bat
```

Le script va :
1. ✅ Vérifier Node.js et npm
2. ✅ Installer toutes les dépendances
3. ✅ Créer le dossier `db/`
4. ✅ Créer le fichier `.env` si nécessaire
5. ✅ Initialiser la base de données
6. ✅ Démarrer automatiquement l'application

### Étape 3: Utiliser l'Application

Ouvrez votre navigateur et allez à :
```
http://localhost:3000
```

Cliquez sur **"Charger depuis le disque"** et entrez votre chemin Windows :
```
E:\letgo
```

✅ **Ça marchera !** L'application tourne maintenant sur Windows et peut accéder à tous vos disques.

---

## 🔄 Alternative: Installation Manuelle

Si vous préférez installer manuellement :

### 1. Créer un dossier sur Windows

```cmd
mkdir E:\sop-unblocker-app
cd E:\sop-unblocker-app
```

### 2. Copier tous les fichiers

Copiez le contenu du projet vers `E:\sop-unblocker-app`

### 3. Installer les dépendances

```cmd
npm install
```

Ou avec Bun :
```cmd
bun install
```

### 4. Initialiser la base de données

```cmd
npm run db:push
```

### 5. Démarrer l'application

```cmd
npm run dev
```

### 6. Accéder à l'application

```
http://localhost:3000
```

---

## 🎯 Une Fois Installé sur Windows

### Charger votre projet E:\letgo

1. Cliquez sur **"Charger depuis le disque"**
2. Entrez: `E:\letgo`
3. Cliquez sur **"Ajouter"**

✅ Le projet sera détecté et ajouté !

### Scanner automatiquement

Vous pouvez aussi cliquer sur **"Scan Projects"** pour scanner automatiquement le répertoire actuel et ses sous-dossiers.

### Autres chemins Windows que vous pouvez utiliser

```
E:\letgo                    # Votre projet principal
E:\projets\mon-app          # Autre projet sur E:
C:\Users\YourName\Projects   # Projets sur C:
D:\Dev\react-app            # Projets sur D:
```

---

## 🚨 Résolution de Problèmes

### Problème: "Node.js n'est pas installé"

**Solution**: Téléchargez et installez Node.js
- https://nodejs.org/
- Choisir la version LTS (recommandée)

### Problème: "npm n'est pas reconnu"

**Solution**: Ajoutez Node.js au PATH Windows
1. Recherchez "Variables d'environnement" dans Windows
2. Cliquez sur "Modifier les variables d'environnement système"
3. Ajoutez le chemin vers Node.js au PATH
4. Redémarrez votre terminal

### Problème: "Le port 3000 est déjà utilisé"

**Solution**: Arrêtez l'autre application ou changez le port
```cmd
# Option 1: Arrêter l'autre application (Ctrl+C)

# Option 2: Changer le port dans package.json
# Modifier la ligne "dev": "next dev -p 3001"
```

### Problème: "Erreur d'installation des dépendances"

**Solution**: Réessayez ou nettoyez le cache
```cmd
# Option 1: Réinstaller
npm install

# Option 2: Nettoyer le cache npm
npm cache clean --force
npm install

# Option 3: Utiliser un autre registre
npm install --registry https://registry.npmjs.org/
```

---

## 📚 Voir Aussi

- **WINDOWS-INSTALLATION.md** - Guide d'installation détaillé
- **LOADER-PROJETS.md** - Guide pour charger les projets

---

## ✅ Checklist d'Installation

- [ ] Copier le projet vers Windows (ex: `E:\sop-unblocker-app`)
- [ ] Ouvrir une invite de commandes
- [ ] Naviguer vers le dossier du projet: `cd E:\sop-unblocker-app`
- [ ] Exécuter `install.bat` OU `npm install`
- [ ] Vérifier que Node.js et npm sont installés
- [ ] Vérifier que l'application démarre: `npm run dev`
- [ ] Accéder à http://localhost:3000
- [ ] Tester avec le chemin: `E:\letgo`

---

## 🎉 Succès !

Une fois installé sur Windows, vous pourrez :
- ✅ Charger n'importe quel projet depuis n'importe quel disque
- ✅ Scanner automatiquement vos projets
- ✅ Diagnostiquer et débloquer vos projets
- ✅ Générer des SOP pour toutes vos erreurs

**Bonne chance ! 🚀**

---

**Version**: 1.0.0
**Date**: 2025-01-21
