# Index de Navigation - Documentation Architecture Colisselect

> 📍 **Point de départ** : Utilisez cet index pour naviguer rapidement vers les sections pertinentes

---

## 🎯 Accès Rapide par Besoin

### "Je veux comprendre l'architecture globale"
➡️ Commencez par : [ARCHITECTURE.md - Section 1 & 3](./ARCHITECTURE.md#1-résumé-exécutif)  
➡️ Puis voir : [diagrams/component-diagram.puml](./diagrams/component-diagram.puml)

### "Je dois développer le module de tracking"
➡️ Architecture : [ARCHITECTURE.md - Section 4.2.2](./ARCHITECTURE.md#421-composants-clés)  
➡️ Diagramme : [diagrams/sequence-tracking.puml](./diagrams/sequence-tracking.puml)  
➡️ Code exemple : [code-examples/backend/ShipmentController.php](./code-examples/backend/ShipmentController.php)  
➡️ Frontend : [code-examples/frontend/tracking.js](./code-examples/frontend/tracking.js)

### "Je dois développer le module de devis"
➡️ Architecture : [ARCHITECTURE.md - Section 2.1.3](./ARCHITECTURE.md#213-génération-de-devis-rf-003)  
➡️ Diagramme : [diagrams/sequence-quote.puml](./diagrams/sequence-quote.puml)  
➡️ Code exemple : [code-examples/backend/QuoteController.php](./code-examples/backend/QuoteController.php)  
➡️ Frontend : [code-examples/frontend/quote.js](./code-examples/frontend/quote.js)

### "Je dois créer la base de données"
➡️ Modèle : [ARCHITECTURE.md - Section 7](./ARCHITECTURE.md#7-modèle-de-données)  
➡️ Schéma SQL : [code-examples/database/schema.sql](./code-examples/database/schema.sql)  
➡️ Requêtes exemples : [code-examples/database/sample-queries.sql](./code-examples/database/sample-queries.sql)

### "Je dois déployer en production"
➡️ Plan complet : [ARCHITECTURE.md - Section 12](./ARCHITECTURE.md#12-plan-de-déploiement)  
➡️ Infrastructure : [diagrams/deployment-diagram.puml](./diagrams/deployment-diagram.puml)  
➡️ Configuration : [code-examples/backend/config/config.php](./code-examples/backend/config/config.php)

### "Je dois sécuriser l'application"
➡️ Guide sécurité : [ARCHITECTURE.md - Section 9](./ARCHITECTURE.md#9-sécurité)  
➡️ Analyse risques : [ARCHITECTURE.md - Section 11](./ARCHITECTURE.md#11-analyse-des-risques)

### "Je cherche les API endpoints"
➡️ Spécification : [ARCHITECTURE.md - Section 8](./ARCHITECTURE.md#8-interfaces-api)  
➡️ Implémentation tracking : [code-examples/backend/api/track.php](./code-examples/backend/api/track.php)  
➡️ Implémentation quote : [code-examples/backend/api/quote.php](./code-examples/backend/api/quote.php)

---

## 📚 Navigation par Document

### [ARCHITECTURE.md](./ARCHITECTURE.md) - Document Principal ⭐
**Sections clés** :
1. [Résumé Exécutif](./ARCHITECTURE.md#1-résumé-exécutif) - Vision d'ensemble
2. [Analyse des Besoins](./ARCHITECTURE.md#2-analyse-des-besoins) - Fonctionnels & Non-fonctionnels
3. [Choix de l'Architecture](./ARCHITECTURE.md#3-choix-de-larchitecture) - Justifications
4. [Composants et Couches](./ARCHITECTURE.md#4-définition-des-composants-et-couches) - Structure détaillée
5. [Diagrammes](./ARCHITECTURE.md#5-conception-de-schémas-et-diagrammes) - Descriptions UML
6. [Spécifications Techniques](./ARCHITECTURE.md#6-spécifications-techniques) - Standards, conventions
7. [Modèle de Données](./ARCHITECTURE.md#7-modèle-de-données) - Tables, relations
8. [Interfaces API](./ARCHITECTURE.md#8-interfaces-api) - Endpoints REST
9. [Sécurité](./ARCHITECTURE.md#9-sécurité) - Menaces, protections
10. [Performance](./ARCHITECTURE.md#10-performance-et-scalabilité) - Optimisations
11. [Risques](./ARCHITECTURE.md#11-analyse-des-risques) - Analyse, mitigations
12. [Déploiement](./ARCHITECTURE.md#12-plan-de-déploiement) - Procédures
13. [Maintenance](./ARCHITECTURE.md#13-maintenance-et-évolution) - Roadmap

### [README.md](./README.md) - Guide d'Utilisation
- Structure documentation
- Guide lecture par rôle
- Instructions visualisation diagrammes
- Concepts clés

### [LIVRABLES.md](./LIVRABLES.md) - Inventaire Complet
- Liste tous les fichiers créés
- Statistiques
- Correspondance avec demande initiale

---

## 🗂️ Navigation par Type de Fichier

### 📊 Diagrammes UML (PlantUML)

| Diagramme | Fichier | Description |
|-----------|---------|-------------|
| **Classes** | [class-diagram.puml](./diagrams/class-diagram.puml) | Modèle objet complet : entités, controllers, relations |
| **Séquence - Quote** | [sequence-quote.puml](./diagrams/sequence-quote.puml) | Flow génération devis avec calcul tarif |
| **Séquence - Tracking** | [sequence-tracking.puml](./diagrams/sequence-tracking.puml) | Flow suivi envoi avec sync API externe |
| **Composants** | [component-diagram.puml](./diagrams/component-diagram.puml) | Architecture globale 3-tier avec dépendances |
| **Déploiement** | [deployment-diagram.puml](./diagrams/deployment-diagram.puml) | Infrastructure VPS avec spécifications |

### 💻 Code Backend PHP

| Fichier | Rôle | Lignes |
|---------|------|--------|
| [Shipment.php](./code-examples/backend/Shipment.php) | Entité Envoi | ~200 |
| [ShipmentController.php](./code-examples/backend/ShipmentController.php) | Controller Tracking | ~200 |
| [QuoteController.php](./code-examples/backend/QuoteController.php) | Controller Devis | ~250 |
| [Database.php](./code-examples/backend/Database.php) | Singleton DB | ~150 |
| [api/track.php](./code-examples/backend/api/track.php) | Endpoint GET tracking | ~80 |
| [api/quote.php](./code-examples/backend/api/quote.php) | Endpoint POST devis | ~100 |
| [config/config.php](./code-examples/backend/config/config.php) | Configuration app | ~250 |

### 🎨 Code Frontend JavaScript

| Fichier | Rôle | Lignes |
|---------|------|--------|
| [tracking.js](./code-examples/frontend/tracking.js) | Module suivi envois | ~250 |
| [quote.js](./code-examples/frontend/quote.js) | Module génération devis | ~300 |

### 🗄️ Base de Données SQL

| Fichier | Contenu | Lignes |
|---------|---------|--------|
| [schema.sql](./code-examples/database/schema.sql) | 8 tables, vues, procédures, triggers, données initiales | ~400 |
| [sample-queries.sql](./code-examples/database/sample-queries.sql) | 27 requêtes exemples (SELECT, INSERT, UPDATE, analytics) | ~350 |

---

## 🎓 Navigation par Rôle

### 👨‍💻 Développeur Backend

**Priorité 1** :
- [ ] [ARCHITECTURE.md - Section 4.2](./ARCHITECTURE.md#42-couche-métier-backend-php) (Couche Métier)
- [ ] [class-diagram.puml](./diagrams/class-diagram.puml)
- [ ] [Tous les fichiers backend/](./code-examples/backend/)

**Priorité 2** :
- [ ] [ARCHITECTURE.md - Section 7](./ARCHITECTURE.md#7-modèle-de-données) (DB)
- [ ] [schema.sql](./code-examples/database/schema.sql)
- [ ] [ARCHITECTURE.md - Section 8](./ARCHITECTURE.md#8-interfaces-api) (API)

### 🎨 Développeur Frontend

**Priorité 1** :
- [ ] [ARCHITECTURE.md - Section 4.1](./ARCHITECTURE.md#41-couche-présentation-frontend) (Frontend)
- [ ] [tracking.js](./code-examples/frontend/tracking.js)
- [ ] [quote.js](./code-examples/frontend/quote.js)

**Priorité 2** :
- [ ] [ARCHITECTURE.md - Section 8](./ARCHITECTURE.md#8-interfaces-api) (Consommer API)
- [ ] [sequence-*.puml](./diagrams/) (Comprendre flows)

### 🔧 DevOps / SysAdmin

**Priorité 1** :
- [ ] [ARCHITECTURE.md - Section 12](./ARCHITECTURE.md#12-plan-de-déploiement)
- [ ] [deployment-diagram.puml](./diagrams/deployment-diagram.puml)
- [ ] [config.php](./code-examples/backend/config/config.php)

**Priorité 2** :
- [ ] [ARCHITECTURE.md - Section 10](./ARCHITECTURE.md#10-performance-et-scalabilité)
- [ ] [ARCHITECTURE.md - Section 9](./ARCHITECTURE.md#9-sécurité)

### 📋 Chef de Projet / Product Owner

**Priorité 1** :
- [ ] [ARCHITECTURE.md - Section 1](./ARCHITECTURE.md#1-résumé-exécutif)
- [ ] [ARCHITECTURE.md - Section 2](./ARCHITECTURE.md#2-analyse-des-besoins)
- [ ] [component-diagram.puml](./diagrams/component-diagram.puml)

**Priorité 2** :
- [ ] [ARCHITECTURE.md - Section 11](./ARCHITECTURE.md#11-analyse-des-risques)
- [ ] [ARCHITECTURE.md - Section 13.3](./ARCHITECTURE.md#133-plan-dévolution) (Roadmap)

### 🏗️ Architecte / Lead Tech

**Lecture complète recommandée** :
- [ ] [ARCHITECTURE.md](./ARCHITECTURE.md) - Intégralité
- [ ] Tous les diagrammes
- [ ] Review code-examples

---

## 🔍 Recherche Rapide par Concept

### Patterns de Conception
- **MVC** : [ARCHITECTURE.md - Section 3.2.1](./ARCHITECTURE.md#321-mvc-simplifié)
- **Singleton** : [Database.php](./code-examples/backend/Database.php)
- **Repository** : [ShipmentController.php](./code-examples/backend/ShipmentController.php)

### Sécurité
- **Injection SQL** : [ARCHITECTURE.md - Section 9.2.1](./ARCHITECTURE.md#921-protection-injection-sql)
- **XSS** : [ARCHITECTURE.md - Section 9.2.2](./ARCHITECTURE.md#922-protection-xss)
- **CSRF** : [ARCHITECTURE.md - Section 9.2.3](./ARCHITECTURE.md#923-protection-csrf)
- **Rate Limiting** : [api/quote.php](./code-examples/backend/api/quote.php#L40-L55)

### Performance
- **Cache APCu** : [config.php](./code-examples/backend/config/config.php#L67-L82)
- **Indexes DB** : [schema.sql](./code-examples/database/schema.sql)
- **Optimisation requêtes** : [sample-queries.sql](./code-examples/database/sample-queries.sql)

### Base de Données
- **Tables** : [schema.sql - lignes 1-250](./code-examples/database/schema.sql)
- **Vues** : [schema.sql - lignes 300-330](./code-examples/database/schema.sql)
- **Procédures** : [schema.sql - lignes 340-375](./code-examples/database/schema.sql)
- **Triggers** : [schema.sql - lignes 380-395](./code-examples/database/schema.sql)

---

## 📖 Parcours d'Apprentissage Suggéré

### Niveau 1 : Découverte (30 min)
1. Lire [README.md](./README.md) - Vue d'ensemble
2. Lire [ARCHITECTURE.md - Section 1](./ARCHITECTURE.md#1-résumé-exécutif)
3. Visualiser [component-diagram.puml](./diagrams/component-diagram.puml)

### Niveau 2 : Compréhension (2h)
1. Lire [ARCHITECTURE.md - Sections 2-4](./ARCHITECTURE.md)
2. Examiner [class-diagram.puml](./diagrams/class-diagram.puml)
3. Parcourir [sequence-*.puml](./diagrams/)
4. Lire code-examples principaux

### Niveau 3 : Maîtrise (1 jour)
1. Lire [ARCHITECTURE.md](./ARCHITECTURE.md) intégralité
2. Analyser tous les diagrammes
3. Étudier tous les code-examples
4. Tester requêtes SQL

### Niveau 4 : Expert (continue)
1. Implémenter code basé sur exemples
2. Adapter architecture selon besoins
3. Contribuer améliorations

---

## 🔗 Liens Externes Utiles

**Technologies** :
- PHP 8.1 : https://www.php.net/docs.php
- MySQL 8.0 : https://dev.mysql.com/doc/
- PlantUML : https://plantuml.com/

**Standards** :
- PSR-12 : https://www.php-fig.org/psr/psr-12/
- REST API : https://restfulapi.net/

**Sécurité** :
- OWASP Top 10 : https://owasp.org/www-project-top-ten/

---

## 📞 Support

**Documentation** :
- Questions générales : Voir [README.md - FAQ](./README.md#questions-fréquentes)
- Questions techniques : Consulter sections pertinentes ARCHITECTURE.md
- Code : Examiner code-examples commentés

**Contact** :
- Architecture : architect@colisselect.com
- Dev : dev@colisselect.com

---

**Dernière mise à jour** : 2025-10-15  
**Version documentation** : 1.0
