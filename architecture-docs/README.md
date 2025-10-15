# Documentation d'Architecture - Colisselect

Bienvenue dans la documentation complète de l'architecture du site web Colisselect, une plateforme de messagerie et d'expédition internationale.

## 📋 Table des Matières

- [Vue d'Ensemble](#vue-densemble)
- [Structure de la Documentation](#structure-de-la-documentation)
- [Guide de Lecture](#guide-de-lecture)
- [Comment Utiliser Cette Documentation](#comment-utiliser-cette-documentation)
- [Visualisation des Diagrammes](#visualisation-des-diagrammes)

## 🎯 Vue d'Ensemble

Ce projet consiste en la conception architecturale complète d'un site web custom (sans CMS) pour Colisselect, comprenant :

- **Frontend** : HTML5/CSS3/JavaScript (jQuery)
- **Backend** : PHP 8.1+ avec architecture MVC
- **Base de données** : MySQL 8.0
- **Infrastructure** : VPS avec LiteSpeed

**Objectifs principaux** :
- Présentation des services d'expédition
- Suivi des envois en temps réel (tracking)
- Génération de devis automatique
- Blog et témoignages clients

## 📁 Structure de la Documentation

```
architecture-docs/
├── README.md                           # Ce fichier
├── ARCHITECTURE.md                     # 📘 Document principal (LIRE EN PREMIER)
│
├── diagrams/                           # Diagrammes UML
│   ├── class-diagram.puml             # Diagramme de classes
│   ├── sequence-quote.puml            # Séquence génération devis
│   ├── sequence-tracking.puml         # Séquence suivi envoi
│   ├── component-diagram.puml         # Diagramme de composants
│   └── deployment-diagram.puml        # Diagramme de déploiement
│
└── code-examples/                      # Exemples de code
    ├── frontend/
    │   ├── tracking.js                # Module tracking JavaScript
    │   └── quote.js                   # Module devis JavaScript
    │
    ├── backend/
    │   ├── Shipment.php               # Entité Envoi
    │   ├── ShipmentController.php     # Contrôleur Envois
    │   ├── QuoteController.php        # Contrôleur Devis
    │   ├── Database.php               # Classe DB (Singleton)
    │   │
    │   ├── api/
    │   │   ├── track.php              # Endpoint tracking
    │   │   └── quote.php              # Endpoint devis
    │   │
    │   └── config/
    │       ├── config.php             # Configuration application
    │       └── .env.example           # Variables d'environnement
    │
    └── database/
        ├── schema.sql                 # Schéma complet DB
        └── sample-queries.sql         # Requêtes d'exemple
```

## 📖 Guide de Lecture

### Pour Démarrer Rapidement

**Lecteur pressé ? Commencez par :**

1. **ARCHITECTURE.md - Section 1** : Résumé Exécutif (5 min)
2. **diagrams/component-diagram.puml** : Vue d'ensemble composants
3. **code-examples/backend/ShipmentController.php** : Exemple concret

### Pour Compréhension Complète

**Ordre de lecture recommandé :**

1. **ARCHITECTURE.md - Sections 1-3** : Contexte, Besoins, Choix Architecture
2. **diagrams/class-diagram.puml** : Modèle objet
3. **diagrams/sequence-*.puml** : Comprendre les interactions
4. **ARCHITECTURE.md - Sections 4-7** : Composants, Schémas, Spécifications, Données
5. **code-examples/** : Parcourir les exemples de code
6. **ARCHITECTURE.md - Sections 8-13** : API, Sécurité, Performance, Déploiement

### Par Rôle

#### Développeur Backend
- ✅ ARCHITECTURE.md sections 4.2, 6, 7, 8, 9
- ✅ `code-examples/backend/`
- ✅ `database/schema.sql`
- ✅ diagrams/class-diagram.puml

#### Développeur Frontend
- ✅ ARCHITECTURE.md sections 4.1, 8 (API)
- ✅ `code-examples/frontend/`
- ✅ diagrams/sequence-*.puml

#### DevOps / SysAdmin
- ✅ ARCHITECTURE.md sections 10, 12 (Performance, Déploiement)
- ✅ diagrams/deployment-diagram.puml
- ✅ `code-examples/backend/config/`

#### Chef de Projet / Product Owner
- ✅ ARCHITECTURE.md sections 1, 2, 11, 13 (Contexte, Besoins, Risques, Évolution)
- ✅ diagrams/component-diagram.puml

#### Architecte / Lead Tech
- ✅ **Tout le document ARCHITECTURE.md**
- ✅ Tous les diagrammes
- ✅ Review code-examples

## 🔧 Comment Utiliser Cette Documentation

### Pour Développement

**Démarrer un nouveau module :**
1. Consulter ARCHITECTURE.md section 4 (Composants)
2. Voir diagramme de classes pour relations
3. Utiliser code-examples comme template
4. Respecter conventions PSR-12

**Exemple - Ajouter endpoint API** :
```bash
# 1. Lire spec API
less architecture-docs/ARCHITECTURE.md  # Section 8

# 2. Copier template
cp code-examples/backend/api/track.php code-examples/backend/api/new-endpoint.php

# 3. Adapter selon besoins
# ...
```

### Pour Tests

**Tests Unitaires** :
```php
// Référence : code-examples/backend/QuoteController.php
// Tests : Valider calcul tarifs selon formule documentée
```

**Tests d'Intégration** :
```bash
# Référence : database/sample-queries.sql
# Utiliser requêtes exemples pour valider DB
```

### Pour Déploiement

**Suivre** : ARCHITECTURE.md section 12

```bash
# 1. Setup serveur
# Suivre procédure 12.2.1

# 2. Déployer code
./deploy.sh  # Script documenté en 12.2.2

# 3. Vérifier checklist
# Section 12.3
```

## 📊 Visualisation des Diagrammes

Les diagrammes sont au format **PlantUML** (`.puml`).

### Option 1 : Visual Studio Code (Recommandé)

1. Installer extension **PlantUML** :
   ```
   Ext: jebbs.plantuml
   ```

2. Ouvrir fichier `.puml`

3. `Alt+D` pour preview

### Option 2 : En Ligne

1. Aller sur https://www.plantuml.com/plantuml/uml/

2. Copier/coller contenu fichier `.puml`

3. Cliquer "Submit"

### Option 3 : Ligne de Commande

```bash
# Installer PlantUML
sudo apt install plantuml

# Générer PNG
plantuml diagrams/class-diagram.puml

# Ouvrir
xdg-open diagrams/class-diagram.png
```

### Option 4 : Export PDF (pour présentation)

```bash
# Avec PlantUML installé
plantuml -tpdf diagrams/*.puml

# Combine tous les diagrammes
pdftk diagrams/*.pdf cat output all-diagrams.pdf
```

## 🎓 Concepts Clés

### Architecture 3-Tiers

```
┌─────────────────┐
│  PRÉSENTATION   │  HTML/CSS/JS (Frontend)
└────────┬────────┘
         │ HTTP/AJAX
┌────────▼────────┐
│  MÉTIER         │  PHP Controllers + Services
└────────┬────────┘
         │ SQL
┌────────▼────────┐
│  DONNÉES        │  MySQL + Cache
└─────────────────┘
```

### Pattern MVC

- **Model** : Entités (Shipment, Quote) + DB
- **View** : Templates HTML / JSON responses
- **Controller** : Orchestration logique

### API REST

- **GET** `/api/track.php?tracking=XXX` : Récupérer
- **POST** `/api/quote.php` : Créer
- **PUT** `/api/shipment.php` : Mettre à jour

## 🔐 Sécurité - Points Clés

- ✅ **Toutes** les requêtes DB utilisent PDO avec paramètres préparés
- ✅ HTTPS obligatoire (TLS 1.3)
- ✅ CSRF tokens sur formulaires
- ✅ Rate limiting API (10 req/min pour devis)
- ✅ Headers sécurité (CSP, X-Frame-Options, etc.)

**Référence** : ARCHITECTURE.md section 9

## ⚡ Performance - Optimisations

- ⚡ Cache APCu pour services/destinations (TTL 1h)
- ⚡ Indexes DB sur colonnes fréquentes
- ⚡ Minification CSS/JS
- ⚡ Lazy loading images
- ⚡ Compression Brotli (LiteSpeed)

**Référence** : ARCHITECTURE.md section 10

## 🚀 Déploiement Rapide

```bash
# 1. Clone repo
git clone https://github.com/colisselect/website.git

# 2. Configuration
cp .env.example .env
nano .env  # Remplir DB credentials

# 3. Setup DB
mysql -u root -p < architecture-docs/code-examples/database/schema.sql

# 4. Permissions
chmod -R 775 storage logs uploads

# 5. Test
curl http://localhost/api/track.php?tracking=TEST
```

**Pour production complète** : Voir ARCHITECTURE.md section 12

## 📞 Support et Contributions

### Questions Fréquentes

**Q: Pourquoi PHP et pas Node.js/Python ?**  
R: Équipe familière PHP, hébergement simple, performance suffisante. Voir ARCHITECTURE.md section 3.1.2.

**Q: Peut-on migrer vers un framework (Laravel) plus tard ?**  
R: Oui, architecture MVC facilite migration. Phase 1 custom pour rapidité.

**Q: Comment scale si trafic explose ?**  
R: Plan défini en ARCHITECTURE.md section 10.3 (Redis, Load Balancer, Replicas DB).

### Contribuer

1. Lire document complet
2. Respecter conventions PSR-12
3. Tester code localement
4. Créer Pull Request avec description claire

### Contact

- **Architecture** : [architect@colisselect.com]
- **Dev Support** : [dev@colisselect.com]
- **Bugs** : https://github.com/colisselect/website/issues

## 📝 Changelog Documentation

| Version | Date | Modifications |
|---------|------|---------------|
| 1.0 | 2025-10-15 | Version initiale complète |

## 📄 Licence

Ce projet est propriété de Colisselect. Tous droits réservés.

---

**Bonne lecture ! 🚀**

*Pour toute question ou clarification, référez-vous d'abord au document principal ARCHITECTURE.md ou contactez l'équipe.*
