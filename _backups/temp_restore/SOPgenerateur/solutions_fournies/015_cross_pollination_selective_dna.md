# ARCH-015 : Cross-Pollination Hub & Selective DNA Injection

> **Statut : Validé (Nuclear Protocol Layer)**
> **Auteur : Tiger Engineering Lead**
> **Date : 21/02/2026**

## 🎯 Concept stratégique
Le système **Cross-Pollination** (Pollinisation Croisée) permet à la Forge de ne pas partir d'une page blanche en injectant l'ADN d'un projet existant dans une nouvelle génération. L'innovation majeure réside dans le **Selective DNA**, permettant un filtrage granulaire des éléments à importer.

## 🏗️ Architecture Technique

### 1. InspirationAuditor (Backend)
Le moteur d'analyse effectue un audit de sécurité et de structure du projet source :
- **Filtres granulaires :** 
  - `design` : Styles CSS, palettes, variables de thème.
  - `features` : Logique métier, services, algorithmes.
  - `services` : Intégrations API, authentification, communication.
  - `others` : Structure de dossiers, configuration tooling, scripts.
- **Extraction :** Le contexte extrait est compressé et formaté comme un "blueprint d'inspiration" pour le LLM.

### 2. UI d'injection (Frontend)
Une interface en deux étapes dans `InspirationSelectorModal.tsx` :
1. **Sélection du projet source :** Recherche et sélection via le système de fichiers.
2. **Filtrage ADN :** Cases à cocher permettant de définir précisément le périmètre d'inspiration.

### 3. Pipeline de Génération
L'ADN sélectionné est transmis au `Nuclear Protocol` :
- Le prompt système du LLM est dynamiquement ajusté pour inclure des directives d'imitation ou de réutilisation basées sur les filtres.

## 🛠️ Solutions implémentées
- **Sécurité :** Validation stricte des chemins (`assertAllowedBaseDir`) pour empêcher toute fuite de données hors du périmètre autorisé.
- **Performance :** L'audit est limité en profondeur (3 niveaux par défaut) pour maintenir une latence de génération faible.

## 🧪 Validation opérationnelle
| Test | Résultat |
| :--- | :--- |
| Injection 'design' uniquement | Le nouveau projet adopte les couleurs/fonts sans copier la logique. |
| Injection 'services' uniquement | Les routes API et les modèles de données sont reproduits fidèlement. |
| Cross-Pollination complète | Clonage structurel et fonctionnel assisté par IA. |

---
> *Note : Ce protocole remplace l'ancienne méthode de duplication manuelle par un système d'apprentissage contextuel assisté par IA.*
