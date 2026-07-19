# Erreur Rencontrée : Échec de connexion au Pipe Docker (Docker Desktop Offline)

## ❌ Problème
L'exécution de `docker-compose up` retourne l'erreur : `open //./pipe/dockerDesktopLinuxEngine: Le fichier spécifié est introuvable`.

## 🔍 Cause Racine
Sous Windows, Docker Desktop utilise un tube nommé (Pipe) pour communiquer avec le client. Si le service Docker Desktop n'est pas lancé ou est en cours de redémarrage, le pipe est inexistant, rendant toute commande Docker impossible depuis le terminal.

## ✅ Résolution (Atomic Fix)
1. Lancer l'application **Docker Desktop**.
2. Attendre que l'icône de la baleine soit **stable et verte**.
3. Relancer la commande `docker-compose up -d`.

## 🛡️ Prévention
Intégrer une vérification de l'état du daemon Docker (`docker info`) dans les scripts de lancement automatisés (`.ps1` ou `.js`) pour alerter l'utilisateur avant de tenter l'orchestration des conteneurs.

[ID: ERR_016_DOCKER_OFFLINE]
