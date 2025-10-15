# Document d'Architecture : Site Web Colisselect
## Plateforme de Messagerie et d'Expédition Internationale

---

**Version:** 1.0  
**Date:** 15 Octobre 2025  
**Statut:** Document de Conception Final  
**Auteurs:** Équipe de Développement Colisselect

---

## Table des Matières

1. [Résumé Exécutif](#1-résumé-exécutif)
2. [Analyse des Besoins](#2-analyse-des-besoins)
3. [Choix de l'Architecture](#3-choix-de-larchitecture)
4. [Définition des Composants et Couches](#4-définition-des-composants-et-couches)
5. [Conception de Schémas et Diagrammes](#5-conception-de-schémas-et-diagrammes)
6. [Spécifications Techniques](#6-spécifications-techniques)
7. [Modèle de Données](#7-modèle-de-données)
8. [Interfaces API](#8-interfaces-api)
9. [Sécurité](#9-sécurité)
10. [Performance et Scalabilité](#10-performance-et-scalabilité)
11. [Analyse des Risques et Stratégies d'Atténuation](#11-analyse-des-risques-et-stratégies-datténuation)
12. [Plan de Déploiement](#12-plan-de-déploiement)
13. [Maintenance et Évolution](#13-maintenance-et-évolution)
14. [Conclusion](#14-conclusion)
15. [Annexes](#15-annexes)

---

## 1. Résumé Exécutif

### 1.1 Contexte du Projet

Colisselect est une entreprise de services logistiques de taille moyenne souhaitant développer une présence web pour promouvoir et gérer ses services d'expédition internationale. Le site web doit servir à la fois de vitrine commerciale et d'outil opérationnel pour les clients existants et potentiels.

### 1.2 Objectifs Principaux

- **Commercial** : Présenter les services d'expédition (maritime, aérien, porte-à-porte)
- **Opérationnel** : Permettre le suivi des envois en temps réel
- **Service Client** : Générer des devis instantanés et personnalisés
- **Marketing** : Publier du contenu éducatif via un blog et afficher des témoignages

### 1.3 Contraintes

- Budget limité nécessitant un VPS plutôt qu'une infrastructure cloud complexe
- Équipe de développement réduite (2-3 développeurs)
- Connexions internet variables dans certaines zones géographiques
- Nécessité d'un développement sur mesure pour une flexibilité maximale (pas de CMS)

### 1.4 Approche Architecturale

Architecture **client-serveur** en trois couches avec code custom :
- **Frontend** : HTML5, CSS3, JavaScript (jQuery pour interactions dynamiques)
- **Backend** : PHP 8.1+ avec architecture MVC simplifiée
- **Base de données** : MySQL 8.0 avec InnoDB
- **Serveur Web** : LiteSpeed pour performance optimale

---

## 2. Analyse des Besoins

### 2.1 Besoins Fonctionnels

#### 2.1.1 Présentation des Services (RF-001)

**Description** : Page d'accueil et sections dédiées présentant les trois types de services.

**Fonctionnalités** :
- Descriptions détaillées des services (maritime, aérien, porte-à-porte)
- Comparaison visuelle des options
- Avantages et délais par type de service
- Appels à l'action (CTA) pour demander un devis

**Utilisateurs concernés** : Visiteurs anonymes, prospects

**Priorité** : Haute

#### 2.1.2 Suivi des Envois (RF-002)

**Description** : Module de tracking permettant le suivi en temps réel des colis.

**Fonctionnalités** :
- Formulaire de recherche par numéro de tracking
- Affichage du statut actuel (en attente, en transit, livré)
- Timeline visuelle de progression
- Localisation et date de livraison estimée
- Synchronisation avec APIs des transporteurs

**Utilisateurs concernés** : Clients, expéditeurs

**Priorité** : Critique

**Scénario d'usage** :
```
1. Client saisit le numéro de tracking (format: CSEL-YYYYMMDD-XXXXX)
2. Système valide le format et recherche dans la base de données
3. Si trouvé, affichage des informations complètes
4. Mise à jour automatique depuis API externe si nécessaire
5. Affichage de la timeline avec historique
```

#### 2.1.3 Génération de Devis (RF-003)

**Description** : Calculateur de tarifs basé sur critères multiples.

**Fonctionnalités** :
- Formulaire avec champs : poids, origine, destination, type de service
- Calcul automatique du prix selon grille tarifaire
- Affichage détaillé de la décomposition du prix
- Sauvegarde du devis (référence unique)
- Conversion du devis en envoi
- Export PDF du devis

**Algorithme de calcul** :
```
Prix Total = (Poids × Tarif Base Service) × Multiplicateur Zone × Facteur Poids Lourd

Où :
- Tarif Base : Maritime (2.50€/kg), Aérien (8.00€/kg), Porte-à-porte (12.00€/kg)
- Multiplicateur Zone : Europe (1.0), Afrique (1.3), Amérique (1.5), Asie (1.8), Océanie (2.0)
- Facteur Poids Lourd : 1.15 si poids > 100kg, sinon 1.0
```

**Utilisateurs concernés** : Prospects, clients

**Priorité** : Haute

#### 2.1.4 Blog et Témoignages (RF-004)

**Description** : Section contenu pour engagement et SEO.

**Fonctionnalités Blog** :
- Liste des articles avec pagination
- Aperçus (excerpt) et images
- Pages détail article avec contenu complet
- Recherche full-text
- Compteur de vues

**Fonctionnalités Témoignages** :
- Affichage des témoignages approuvés
- Système de notation (1-5 étoiles)
- Modération admin avant publication

**Utilisateurs concernés** : Visiteurs, administrateurs

**Priorité** : Moyenne

### 2.2 Besoins Non Fonctionnels

#### 2.2.1 Performance (NFR-001)

| Métrique | Objectif | Justification |
|----------|----------|---------------|
| Temps de chargement initial | < 3 secondes | Connexions lentes dans certaines zones |
| Temps de réponse API | < 500ms | Expérience utilisateur fluide |
| Concurrent users | 100 simultanés | Trafic estimé à 1000 visites/jour |
| Disponibilité | 99.5% uptime | ~43h downtime/an acceptable |

**Stratégies** :
- Minification CSS/JS
- Compression Gzip/Brotli
- Cache APCu pour données fréquentes
- Lazy loading des images
- CDN pour assets statiques (optionnel)

#### 2.2.2 Sécurité (NFR-002)

**Menaces Identifiées** :
- Injection SQL
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- Brute force sur formulaires
- Exposition de données sensibles

**Mesures de Protection** :
- Requêtes préparées (PDO) pour toutes interactions DB
- Validation et sanitization des entrées
- Tokens CSRF sur formulaires critiques
- HTTPS obligatoire (TLS 1.3)
- Headers de sécurité (CSP, X-Frame-Options, etc.)
- Rate limiting sur API
- Hashing bcrypt pour mots de passe (si authentification)

#### 2.2.3 Scalabilité (NFR-003)

**Phase 1 (MVP)** : Serveur unique VPS
- 1000 visites/jour
- 50 devis/jour
- 30 tracking/jour

**Phase 2 (6-12 mois)** : Optimisation
- 5000 visites/jour
- Cache Redis
- Load balancer si nécessaire

**Architecture évolutive** :
- Séparation base de données possible
- Stateless API permettant réplication
- Sessions en DB ou Redis (pas en fichiers)

#### 2.2.4 Maintenabilité (NFR-004)

**Code Quality** :
- PSR-12 coding standards pour PHP
- Documentation PHPDoc
- Commentaires en français
- Architecture modulaire (MVC)

**Outils** :
- Git pour versionnage
- Composer pour dépendances PHP
- Scripts de déploiement automatisés

#### 2.2.5 Usabilité (NFR-005)

**Responsive Design** :
- Mobile-first approach
- Breakpoints : 320px (mobile), 768px (tablet), 1024px (desktop)
- Touch-friendly UI (boutons > 44px)

**Accessibilité** :
- Contraste WCAG AA minimum
- Navigation clavier
- Alt text sur images
- Labels sur formulaires

**Internationalisation (future)** :
- Structure prête pour multilingue (fr/en)
- Format dates/monnaies localisés

### 2.3 Exigences Techniques

#### 2.3.1 Stack Technologique

| Couche | Technologie | Version | Justification |
|--------|-------------|---------|---------------|
| **Frontend** |
| HTML | HTML5 | - | Standard moderne, sémantique |
| CSS | CSS3 + Framework léger | - | Responsive, animations |
| JavaScript | Vanilla JS + jQuery | 3.6+ | Compatibilité, courbe d'apprentissage |
| **Backend** |
| Langage | PHP | 8.1+ | Maturité, hébergement facile |
| Framework | Custom MVC | - | Flexibilité, pas de dépendance |
| **Base de Données** |
| SGBD | MySQL | 8.0+ | Fiabilité, performance |
| **Infrastructure** |
| Serveur Web | LiteSpeed | Latest | Performance supérieure à Apache |
| OS | Ubuntu Linux | 22.04 LTS | Support long terme |
| Processeur PHP | PHP-FPM | 8.1+ | Performance |

#### 2.3.2 Intégrations Externes

**API Logistique** :
- DHL API pour tracking maritime/aérien
- FedEx API (optionnel)
- Format : REST/JSON
- Fréquence sync : 30 minutes

**Service Email** :
- SMTP externe (ex: SendGrid, Mailgun)
- Templates HTML responsive
- Notifications : création envoi, changement statut, livraison

**Paiement (Phase 2)** :
- Stripe ou PayPal
- Webhooks pour confirmation

---

## 3. Choix de l'Architecture

### 3.1 Style Architectural : Client-Serveur à 3 Couches

#### 3.1.1 Description

Architecture **client-serveur** classique organisée en trois couches logiques distinctes :

1. **Couche Présentation** : Interface utilisateur (HTML/CSS/JS)
2. **Couche Métier** : Logique applicative (PHP Controllers + Services)
3. **Couche Données** : Persistance (MySQL + Cache)

```
┌─────────────────────────────────────┐
│   COUCHE PRÉSENTATION               │
│   - Pages HTML/CSS                  │
│   - JavaScript (jQuery)             │
│   - Responsive UI                   │
└──────────────┬──────────────────────┘
               │ HTTP/AJAX
               │
┌──────────────▼──────────────────────┐
│   COUCHE MÉTIER (Backend PHP)       │
│   ┌───────────────────────────┐    │
│   │ Controllers (API)         │    │
│   │ - ShipmentController      │    │
│   │ - QuoteController         │    │
│   │ - BlogController          │    │
│   └─────────┬─────────────────┘    │
│             │                        │
│   ┌─────────▼─────────────────┐    │
│   │ Business Logic            │    │
│   │ - Rate Calculator         │    │
│   │ - Tracking Service        │    │
│   │ - Email Service           │    │
│   └─────────┬─────────────────┘    │
│             │                        │
│   ┌─────────▼─────────────────┐    │
│   │ Entities/Models           │    │
│   │ - Shipment                │    │
│   │ - Quote, Customer         │    │
│   └─────────┬─────────────────┘    │
└─────────────┼──────────────────────┘
              │ SQL/PDO
              │
┌─────────────▼──────────────────────┐
│   COUCHE DONNÉES                    │
│   - MySQL Database                  │
│   - APCu Cache                      │
│   - File Storage (uploads)          │
└─────────────────────────────────────┘
```

#### 3.1.2 Justification du Choix

**Comparaison des Alternatives** :

| Critère | Client-Serveur 3-tier | Monolithique | Microservices | SPA + API |
|---------|----------------------|--------------|---------------|-----------|
| Complexité | ⭐⭐ Faible | ⭐ Très faible | ⭐⭐⭐⭐⭐ Très élevée | ⭐⭐⭐⭐ Élevée |
| Scalabilité | ⭐⭐⭐ Moyenne | ⭐⭐ Limitée | ⭐⭐⭐⭐⭐ Excellente | ⭐⭐⭐⭐ Bonne |
| Maintenabilité | ⭐⭐⭐⭐ Bonne | ⭐⭐ Faible | ⭐⭐⭐ Moyenne | ⭐⭐⭐⭐ Bonne |
| Coût dev | ⭐⭐ Faible | ⭐ Très faible | ⭐⭐⭐⭐⭐ Élevé | ⭐⭐⭐ Moyen |
| Performance | ⭐⭐⭐⭐ Bonne | ⭐⭐⭐ Moyenne | ⭐⭐⭐⭐ Bonne | ⭐⭐⭐⭐⭐ Excellente |
| **Adapté au projet** | ✅ **OUI** | ⚠️ Trop simple | ❌ Trop complexe | ⚠️ Overhead |

**Pourquoi Client-Serveur 3-tier ?**

✅ **Avantages** :
- Séparation claire des responsabilités (SoC)
- Facilité de test par couche
- Équipe réduite peut maîtriser
- Évolutivité possible (migration DB, ajout cache)
- Pattern connu et documenté
- Pas de dépendance à un framework lourd

❌ **Inconvénients assumés** :
- Pas de séparation physique des couches (initialement)
- Moins performant qu'une SPA pure (mais suffisant)
- Nécessite discipline pour maintenir séparation

### 3.2 Pattern de Conception

#### 3.2.1 MVC Simplifié

**Model-View-Controller** adapté pour notre contexte :

- **Model** : Entités (Shipment, Quote) + accès données (Database)
- **View** : Templates HTML ou JSON (pour API)
- **Controller** : Gestion requêtes, orchestration logique métier

**Flow typique** :
```
1. Client → Requête HTTP → Router
2. Router → Sélectionne Controller
3. Controller → Appelle Business Logic
4. Business Logic → Manipule Models
5. Models → Interagit avec Database
6. Controller → Retourne View/JSON
7. Client ← Affiche résultat
```

#### 3.2.2 Patterns Complémentaires

**Singleton** pour connexion DB :
```php
$db = Database::getInstance();
```
- Une seule connexion PDO réutilisée
- Économise ressources

**Repository Pattern** (implicite) :
```php
class ShipmentController {
    public function trackShipment($trackingNumber) {
        // Repository-like logic
        $data = $this->db->query("SELECT ...", [$trackingNumber]);
        return new Shipment($data);
    }
}
```

**Service Layer** :
```php
class RateCalculator {
    public function calculate($weight, $destination, $type) {
        // Business logic isolated
    }
}
```

### 3.3 Réponse aux Exigences

| Exigence | Comment l'architecture répond |
|----------|-------------------------------|
| **Performance** | - Cache APCu pour tarifs<br>- Requêtes optimisées<br>- Assets minifiés |
| **Sécurité** | - Requêtes préparées<br>- Validation centralisée<br>- Headers sécurité |
| **Scalabilité** | - DB séparable facilement<br>- API stateless<br>- Cache externe possible |
| **Maintenabilité** | - Code modulaire par fonctionnalité<br>- Standards PSR<br>- Documentation |
| **Flexibilité** | - Pas de dépendance CMS<br>- Custom code modifiable<br>- Intégrations faciles |

---

## 4. Définition des Composants et Couches

### 4.1 Couche Présentation (Frontend)

#### 4.1.1 Structure des Pages

**Pages Statiques** :
- `index.html` : Page d'accueil
- `services.html` : Présentation détaillée des services
- `about.html` : À propos de Colisselect
- `contact.html` : Formulaire de contact

**Pages Dynamiques** :
- `tracking.html` : Interface de suivi
- `quote.html` : Générateur de devis
- `blog.html` : Liste des articles
- `blog-post.html` : Détail article
- `testimonials.html` : Témoignages clients

#### 4.1.2 Composants JavaScript

**Module Tracking** (`tracking.js`) :
- Classe `TrackingModule`
- Validation format tracking number
- Appel AJAX à `/api/track.php`
- Affichage timeline dynamique
- Gestion erreurs

**Module Quote** (`quote.js`) :
- Classe `QuoteModule`
- Calculateur temps réel
- Formulaire multi-étapes
- Affichage décomposition prix
- Export PDF

**Composants Communs** :
- `form-validator.js` : Validation générique
- `ajax-handler.js` : Wrapper AJAX avec retry
- `notification.js` : Toast messages
- `loader.js` : Spinners de chargement

#### 4.1.3 Styling

**Architecture CSS** :
```
styles/
├── base/
│   ├── reset.css          # Normalisation
│   ├── typography.css     # Fonts, headings
│   └── variables.css      # CSS Custom Properties
├── components/
│   ├── buttons.css
│   ├── forms.css
│   ├── cards.css
│   └── modals.css
├── layout/
│   ├── header.css
│   ├── footer.css
│   ├── grid.css
│   └── responsive.css
└── pages/
    ├── home.css
    ├── tracking.css
    └── quote.css
```

**Framework CSS** : Bootstrap 5 (optionnel) ou Tailwind CSS pour prototypage rapide

### 4.2 Couche Métier (Backend PHP)

#### 4.2.1 Structure des Dossiers

```
backend/
├── api/
│   ├── track.php          # Endpoint tracking
│   ├── quote.php          # Endpoint devis
│   ├── shipment.php       # Endpoint création envoi
│   └── blog.php           # Endpoint blog
├── controllers/
│   ├── ShipmentController.php
│   ├── QuoteController.php
│   ├── BlogController.php
│   └── AuthController.php
├── models/
│   ├── Shipment.php
│   ├── Quote.php
│   ├── Customer.php
│   └── BlogPost.php
├── services/
│   ├── RateCalculator.php
│   ├── TrackingService.php
│   ├── EmailService.php
│   └── CacheService.php
├── config/
│   ├── config.php
│   ├── database.php
│   └── .env
├── utils/
│   ├── Database.php
│   ├── Validator.php
│   └── Logger.php
└── index.php              # Router principal
```

#### 4.2.2 Composants Clés

**ShipmentController** :
```php
Responsabilités :
- trackShipment($trackingNumber) : Recherche et retourne info envoi
- createShipment($data) : Crée nouvel envoi depuis devis
- updateShipmentStatus($id, $status) : Mise à jour statut
- syncWithExternalAPI() : Synchronisation avec transporteurs
```

**QuoteController** :
```php
Responsabilités :
- generateQuote($data) : Calcule et sauvegarde devis
- calculateTariff($weight, $destination, $type) : Logique tarification
- convertQuoteToShipment($quoteId) : Conversion devis → envoi
- getPriceBreakdown() : Détail composition prix
```

**BlogController** :
```php
Responsabilités :
- getAllPosts($limit, $offset) : Liste articles paginée
- getPost($id) : Article complet
- searchPosts($query) : Recherche full-text
- incrementViewCount($id) : Stats
```

**Database** (Singleton) :
```php
Responsabilités :
- getInstance() : Retourne instance unique
- query($sql, $params) : SELECT avec params préparés
- execute($sql, $params) : INSERT/UPDATE/DELETE
- transaction($callback) : Exécution transactionnelle
```

#### 4.2.3 Entités (Models)

**Shipment** :
```php
Propriétés :
- id, trackingNumber, status, origin, destination
- weight, createdAt, updatedAt, customerId

Méthodes :
- getTrackingInfo() : Retourne array complet
- updateStatus($newStatus) : Change statut avec validation
- calculateEstimatedDelivery() : Calcul date livraison
```

**Quote** :
```php
Propriétés :
- id, weight, origin, destination, serviceType
- estimatedPrice, createdAt, expiresAt, customerId

Méthodes :
- isExpired() : Vérifie si devis encore valide
- toArray() : Export pour JSON/DB
```

### 4.3 Couche Données

#### 4.3.1 Base de Données MySQL

**Tables Principales** :
- `customers` : Clients
- `shipments` : Envois
- `quotes` : Devis
- `services` : Catalogue services
- `destinations` : Zones géographiques + tarifs
- `blog_posts` : Articles blog
- `testimonials` : Témoignages
- `tracking_history` : Historique changements statut

**Relations** :
```
customers (1) ──< (N) shipments
customers (1) ──< (N) quotes
quotes (1) ──< (0..1) shipments (conversion)
shipments (1) ──< (N) tracking_history
```

#### 4.3.2 Cache (APCu)

**Données mises en cache** :
```php
Clé                    TTL      Utilisation
'services:all'         1h       Liste services (peu de changements)
'destinations:all'     1h       Liste pays/zones
'blog:recent'          15min    Articles récents page d'accueil
'rates:maritime'       1h       Grille tarifaire maritime
```

**Invalidation** :
- Automatique après TTL
- Manuelle lors de mise à jour admin

#### 4.3.3 Fichiers

**Uploads** :
```
uploads/
├── documents/         # Docs clients (invoices, etc.)
├── blog/             # Images articles
└── testimonials/     # Photos clients (optionnel)
```

**Logs** :
```
logs/
├── app.log           # Logs applicatifs généraux
├── api.log           # Requêtes API
├── database.log      # Erreurs DB
└── security.log      # Tentatives suspectes
```

### 4.4 Interactions Entre Couches

#### Exemple : Génération de Devis

```
[USER]
  │
  │ 1. Remplit formulaire (poids, origine, destination, service)
  ▼
[FRONTEND - quote.js]
  │
  │ 2. Validation côté client (format, valeurs)
  │ 3. POST /api/quote.php (AJAX JSON)
  ▼
[BACKEND - api/quote.php]
  │
  │ 4. Validation serveur, sanitization
  │ 5. Appel QuoteController::generateQuote()
  ▼
[CONTROLLER - QuoteController]
  │
  │ 6. Appel RateCalculator::calculate()
  ▼
[SERVICE - RateCalculator]
  │
  │ 7. Query destinations table (zone, multiplier)
  │ 8. Calcul : baseRate × weight × zoneMultiplier × heavyFactor
  ▼
[DATABASE]
  │
  │ 9. SELECT zone FROM destinations WHERE country = ?
  │ 10. INSERT INTO quotes (...)
  ▼
[CONTROLLER]
  │
  │ 11. Construit réponse JSON
  │ 12. Return {success: true, data: {quoteId, price, ...}}
  ▼
[FRONTEND]
  │
  │ 13. Parse JSON
  │ 14. Affiche résultats (prix, délai, décomposition)
  ▼
[USER]
    Voit le devis affiché
```

---

## 5. Conception de Schémas et Diagrammes

### 5.1 Diagramme de Classes

**Emplacement** : `diagrams/class-diagram.puml`

**Description** : Modèle objet complet montrant les entités principales, leurs propriétés, méthodes, et relations.

**Classes Principales** :
- `Shipment` : Envoi avec tracking
- `Customer` : Client
- `Quote` : Devis
- `Service` : Type de service offert
- `BlogPost`, `Testimonial`
- Controllers : `ShipmentController`, `QuoteController`, etc.
- `Database` : Singleton pour connexion

**Relations** :
- Héritage : Aucun (architecture simple)
- Composition : `ShipmentController` compose `Database`
- Association : `Customer` → `Shipment` (1:N)

### 5.2 Diagrammes de Séquence

#### 5.2.1 Séquence : Génération de Devis

**Emplacement** : `diagrams/sequence-quote.puml`

**Acteurs** :
- Utilisateur
- Frontend (JS)
- Backend (QuoteController)
- Service (RateCalculator)
- Database

**Flow** :
1. Utilisateur soumet formulaire
2. Frontend valide et envoie requête AJAX
3. Backend valide données
4. Query DB pour tarifs de base et zones
5. Service calcule prix
6. Sauvegarde devis en DB
7. Retour JSON au frontend
8. Affichage résultats

**Cas alternatifs** :
- Validation échoue → Erreur 400
- DB indisponible → Erreur 500

#### 5.2.2 Séquence : Suivi d'Envoi

**Emplacement** : `diagrams/sequence-tracking.puml`

**Flow** :
1. Utilisateur saisit tracking number
2. Frontend valide format
3. Backend recherche en DB
4. Si trouvé, vérifier si mise à jour nécessaire (appel API externe)
5. Récupérer historique complet
6. Retour données + timeline
7. Frontend affiche progression visuelle

**Synchronisation API** :
- Si statut pas "delivered" ET dernière MAJ > 30min → sync API
- API externe retourne nouveau statut → update DB + historique

### 5.3 Diagramme de Composants

**Emplacement** : `diagrams/component-diagram.puml`

**Packages** :
1. **Frontend** : Pages, Modules JS, Assets
2. **Backend** : API, Controllers, Services, Models
3. **Data** : MySQL, Cache APCu
4. **External** : API Logistique, SMTP, Payment

**Dépendances** :
- Frontend → Backend (HTTP/AJAX)
- Backend → Data (SQL/Cache)
- Backend → External (HTTPS API calls)

### 5.4 Diagramme de Déploiement

**Emplacement** : `diagrams/deployment-diagram.puml`

**Nœuds** :
- **Client** : Navigateur (Chrome, Firefox, Safari)
- **VPS Server** :
  - LiteSpeed Web Server (port 443 HTTPS)
  - PHP-FPM 8.1
  - MySQL 8.0
  - Cron Jobs (sync, backups)
- **External Services** :
  - API Logistique (DHL, FedEx)
  - SMTP Server
  - CDN (optionnel)

**Connexions** :
- Client ↔ LiteSpeed : HTTPS (TLS 1.3)
- LiteSpeed ↔ PHP-FPM : FastCGI
- PHP-FPM ↔ MySQL : TCP socket (localhost)
- PHP-FPM ↔ External APIs : HTTPS REST

**Spécifications Serveur** :
- OS : Ubuntu 22.04 LTS
- RAM : 4GB
- CPU : 2 vCores
- Stockage : 80GB SSD
- Bande passante : 2TB/mois
- Localisation : Europe (Frankfurt ou Paris pour latence optimale)

---

## 6. Spécifications Techniques

### 6.1 Standards et Conventions

#### 6.1.1 PHP

**PSR Standards** :
- PSR-1 : Basic Coding Standard
- PSR-12 : Extended Coding Style Guide
- PSR-4 : Autoloading (si Composer utilisé)

**Conventions** :
```php
// Nommage classes : PascalCase
class ShipmentController {}

// Nommage méthodes : camelCase
public function trackShipment() {}

// Constantes : SCREAMING_SNAKE_CASE
const STATUS_PENDING = 'pending';

// Variables : camelCase
$trackingNumber = '';

// Commentaires : PHPDoc
/**
 * Calcule le tarif d'un envoi
 * 
 * @param float $weight Poids en kg
 * @param string $destination Code pays
 * @return float Prix en EUR
 */
public function calculateRate($weight, $destination) {}
```

#### 6.1.2 JavaScript

**Standards** :
- ES6+ features supportées (const, let, arrow functions, classes)
- jQuery pour DOM manipulation (compatibility)

**Conventions** :
```javascript
// Classes : PascalCase
class TrackingModule {}

// Fonctions/méthodes : camelCase
function validateTrackingNumber() {}

// Constantes : SCREAMING_SNAKE_CASE
const API_BASE_URL = '/api';

// Variables : camelCase
let trackingNumber = '';

// Commentaires JSDoc
/**
 * Valide un numéro de tracking
 * @param {string} trackingNumber - Numéro à valider
 * @returns {boolean} True si valide
 */
```

#### 6.1.3 SQL

**Conventions** :
```sql
-- Noms tables : snake_case, pluriel
CREATE TABLE shipments (...);

-- Noms colonnes : camelCase OU snake_case (consistent)
-- Choix : camelCase pour matching PHP
id, trackingNumber, createdAt

-- Indexes : idx_
CREATE INDEX idx_tracking ON shipments(trackingNumber);

-- Foreign keys : fk_
CONSTRAINT fk_customer FOREIGN KEY (customerId) ...
```

### 6.2 Sécurité Implémentée

#### 6.2.1 Protection Injection SQL

**Toutes les requêtes utilisent PDO avec paramètres préparés** :

```php
// ✅ CORRECT
$stmt = $pdo->prepare("SELECT * FROM shipments WHERE trackingNumber = ?");
$stmt->execute([$trackingNumber]);

// ❌ INCORRECT (vulnérable)
$result = mysql_query("SELECT * FROM shipments WHERE trackingNumber = '$trackingNumber'");
```

#### 6.2.2 Protection XSS

**Échappement des sorties** :

```php
// En PHP
echo htmlspecialchars($userInput, ENT_QUOTES, 'UTF-8');

// En JavaScript
const safeText = $('<div>').text(userInput).html();
```

#### 6.2.3 Protection CSRF

**Tokens sur formulaires critiques** :

```php
// Génération token
$_SESSION['csrf_token'] = bin2hex(random_bytes(32));

// Validation
if (!hash_equals($_SESSION['csrf_token'], $_POST['csrf_token'])) {
    die('CSRF validation failed');
}
```

```html
<!-- Dans formulaire -->
<input type="hidden" name="csrf_token" value="<?= $_SESSION['csrf_token'] ?>">
```

#### 6.2.4 Rate Limiting

**Implémentation avec APCu** :

```php
$key = "rate_limit_" . $_SERVER['REMOTE_ADDR'];
$requests = apcu_fetch($key) ?: 0;

if ($requests > 10) {
    http_response_code(429);
    die('Too many requests');
}

apcu_store($key, $requests + 1, 60); // 10 req/min
```

#### 6.2.5 Headers de Sécurité

```php
header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Content-Security-Policy: default-src \'self\'; script-src \'self\' \'unsafe-inline\';');
header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
```

### 6.3 Performance

#### 6.3.1 Stratégies de Cache

**APCu (Opcode + Data)** :

```php
// Cache service catalog
$services = apcu_fetch('services:all');
if ($services === false) {
    $services = $db->query("SELECT * FROM services WHERE isActive = TRUE");
    apcu_store('services:all', $services, 3600);
}
```

**Browser Caching (Headers)** :

```php
// Pour assets statiques
header('Cache-Control: public, max-age=31536000'); // 1 an
header('Expires: ' . gmdate('D, d M Y H:i:s', time() + 31536000) . ' GMT');

// Pour pages dynamiques
header('Cache-Control: private, max-age=300'); // 5 min
```

#### 6.3.2 Optimisation Base de Données

**Indexes** :
```sql
-- Index sur colonnes de recherche fréquente
CREATE INDEX idx_tracking ON shipments(trackingNumber);
CREATE INDEX idx_status ON shipments(status);
CREATE INDEX idx_customer ON shipments(customerId);

-- Index composite pour requêtes complexes
CREATE INDEX idx_shipment_search ON shipments(status, createdAt);

-- Full-text search pour blog
CREATE FULLTEXT INDEX ft_blog_search ON blog_posts(title, excerpt, content);
```

**Query Optimization** :
- Utiliser EXPLAIN pour analyser requêtes lentes
- Limiter SELECT (pas de `SELECT *` si inutile)
- Pagination pour grandes listes

#### 6.3.3 Minification et Compression

**Build Process** :
```bash
# CSS Minification
csso styles/main.css -o dist/main.min.css

# JS Minification
uglifyjs scripts/tracking.js -o dist/tracking.min.js

# Gzip compression (automatique LiteSpeed)
# Brotli si disponible (meilleure compression)
```

**Lazy Loading Images** :
```html
<img src="placeholder.jpg" data-src="real-image.jpg" loading="lazy" alt="...">
```

---

## 7. Modèle de Données

### 7.1 Schéma Relationnel

**Fichier** : `code-examples/database/schema.sql`

#### 7.1.1 Table `customers`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Identifiant unique |
| name | VARCHAR(255) | NOT NULL | Nom complet |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Email (login) |
| phone | VARCHAR(50) | - | Téléphone |
| address | TEXT | - | Adresse complète |
| registeredAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | Date inscription |
| lastLogin | DATETIME | - | Dernière connexion |
| isActive | BOOLEAN | DEFAULT TRUE | Compte actif |

**Indexes** :
- PRIMARY KEY (id)
- UNIQUE KEY (email)
- INDEX (isActive)

#### 7.1.2 Table `shipments`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Identifiant unique |
| trackingNumber | VARCHAR(50) | NOT NULL, UNIQUE | Numéro tracking (CSEL-YYYYMMDD-XXXXX) |
| status | ENUM | NOT NULL | pending, in_transit, delivered, cancelled |
| origin | VARCHAR(255) | NOT NULL | Pays origine |
| destination | VARCHAR(255) | NOT NULL | Pays destination |
| weight | DECIMAL(10,2) | NOT NULL | Poids en kg |
| serviceType | ENUM | - | maritime, aerien, porte_a_porte |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | Date création |
| updatedAt | DATETIME | ON UPDATE CURRENT_TIMESTAMP | Dernière MAJ |
| estimatedDelivery | DATE | - | Livraison estimée |
| actualDelivery | DATETIME | - | Livraison réelle |
| customerId | INT | FK → customers(id) | Client |

**Indexes** :
- PRIMARY KEY (id)
- UNIQUE KEY (trackingNumber)
- INDEX (status)
- INDEX (customerId)
- INDEX (createdAt, estimatedDelivery)

**Triggers** :
- `trg_shipment_status_change` : Ajoute entrée dans `tracking_history` lors changement statut

#### 7.1.3 Table `quotes`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Identifiant unique |
| weight | DECIMAL(10,2) | NOT NULL | Poids en kg |
| origin | VARCHAR(255) | NOT NULL | Pays origine |
| destination | VARCHAR(255) | NOT NULL | Pays destination |
| serviceType | ENUM | NOT NULL | Type de service |
| estimatedPrice | DECIMAL(10,2) | NOT NULL | Prix calculé (EUR) |
| createdAt | DATETIME | DEFAULT CURRENT_TIMESTAMP | Date création |
| expiresAt | DATETIME | - | Expiration (7 jours) |
| customerId | INT | FK → customers(id) | Client |
| isConverted | BOOLEAN | DEFAULT FALSE | Converti en envoi |
| shipmentId | INT | FK → shipments(id) | ID envoi créé |

**Indexes** :
- PRIMARY KEY (id)
- INDEX (customerId)
- INDEX (isConverted)
- INDEX (createdAt)

#### 7.1.4 Table `destinations`

| Colonne | Type | Contraintes | Description |
|---------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Identifiant unique |
| country | VARCHAR(255) | NOT NULL, UNIQUE | Nom pays |
| countryCode | VARCHAR(3) | NOT NULL | Code ISO 3166 |
| zone | ENUM | NOT NULL | europe, afrique, amerique, asie, oceanie |
| rateMultiplier | DECIMAL(4,2) | DEFAULT 1.00 | Multiplicateur tarif |
| estimatedDaysMin | INT | - | Délai min (jours) |
| estimatedDaysMax | INT | - | Délai max (jours) |
| isActive | BOOLEAN | DEFAULT TRUE | Destination active |

**Indexes** :
- PRIMARY KEY (id)
- UNIQUE KEY (country)
- INDEX (zone)
- INDEX (countryCode)

### 7.2 Procédures Stockées

#### 7.2.1 sp_convert_quote_to_shipment

**Fonction** : Convertir un devis validé en envoi

**Paramètres** :
- IN `p_quoteId` : ID du devis
- OUT `p_trackingNumber` : Numéro tracking généré

**Logique** :
1. Récupérer données du devis
2. Générer tracking number unique
3. Créer entrée `shipments`
4. Marquer devis comme converti
5. Ajouter entrée historique

**Utilisation** :
```sql
CALL sp_convert_quote_to_shipment(123, @tracking);
SELECT @tracking; -- CSEL-20251015-ABC12
```

### 7.3 Vues

#### 7.3.1 v_shipment_stats

**Description** : Statistiques globales par statut

```sql
CREATE VIEW v_shipment_stats AS
SELECT 
    status,
    COUNT(*) as total,
    AVG(weight) as avg_weight,
    COUNT(DISTINCT customerId) as unique_customers
FROM shipments
GROUP BY status;
```

#### 7.3.2 v_pending_quotes

**Description** : Devis valides non convertis (opportunités commerciales)

```sql
CREATE VIEW v_pending_quotes AS
SELECT 
    q.*,
    c.name as customerName,
    c.email as customerEmail
FROM quotes q
LEFT JOIN customers c ON q.customerId = c.id
WHERE q.isConverted = FALSE
  AND q.expiresAt > NOW()
ORDER BY q.createdAt DESC;
```

### 7.4 Données de Référence

**Fichier** : `code-examples/database/schema.sql` (section DONNÉES INITIALES)

**Services** :
- Fret Maritime Standard : 2.50€/kg
- Fret Aérien Express : 8.00€/kg
- Service Porte-à-Porte Premium : 12.00€/kg

**Destinations** (10 pays principaux pré-chargés) :
- Europe : France, Allemagne, Espagne (multiplier 1.0-1.05)
- Afrique : Sénégal, Côte d'Ivoire (multiplier 1.3-1.35)
- Amérique : USA, Canada (multiplier 1.5-1.55)
- Asie : Chine, Japon (multiplier 1.75-1.8)
- Océanie : Australie (multiplier 2.0)

---

## 8. Interfaces API

### 8.1 Endpoints REST

**Base URL** : `https://www.colisselect.com/api`

**Format** : JSON  
**Authentification** : Pas d'auth pour endpoints publics (tracking, quote). Session cookies pour endpoints admin.

### 8.2 API Tracking

#### GET /api/track.php

**Description** : Récupérer informations d'un envoi par tracking number

**Paramètres** :
- `tracking` (string, required) : Numéro de tracking (format CSEL-YYYYMMDD-XXXXX)

**Exemple Requête** :
```http
GET /api/track.php?tracking=CSEL-20251015-ABC12
```

**Réponse Success (200)** :
```json
{
  "success": true,
  "data": {
    "trackingNumber": "CSEL-20251015-ABC12",
    "status": "in_transit",
    "origin": "France",
    "destination": "Sénégal",
    "weight": 25.5,
    "createdAt": "2025-10-15 10:30:00",
    "updatedAt": "2025-10-16 14:22:00",
    "estimatedDelivery": "2025-10-22"
  }
}
```

**Réponse Error (404)** :
```json
{
  "success": false,
  "error": "Numéro de tracking introuvable"
}
```

**Code Implementation** : `code-examples/backend/api/track.php`

### 8.3 API Quote

#### POST /api/quote.php

**Description** : Générer un devis

**Headers** :
```
Content-Type: application/json
```

**Body** :
```json
{
  "weight": 50.0,
  "origin": "France",
  "destination": "Sénégal",
  "serviceType": "aerien"
}
```

**Validation** :
- `weight` : float > 0, max 10000kg
- `origin` : string, non vide
- `destination` : string, non vide
- `serviceType` : enum (maritime, aerien, porte_a_porte)

**Réponse Success (201)** :
```json
{
  "success": true,
  "data": {
    "quoteId": 456,
    "price": 520.00,
    "currency": "EUR",
    "estimatedDelivery": "2025-10-22",
    "serviceType": "aerien",
    "breakdown": {
      "baseCost": 400.00,
      "zoneSurcharge": 120.00,
      "heavyWeightSurcharge": 0,
      "total": 520.00
    }
  }
}
```

**Réponse Error (400)** :
```json
{
  "success": false,
  "errors": [
    "Poids invalide (doit être > 0)",
    "Destination requise"
  ]
}
```

**Code Implementation** : `code-examples/backend/api/quote.php`

### 8.4 API Blog

#### GET /api/blog.php

**Description** : Récupérer liste des articles publiés

**Paramètres** :
- `limit` (int, optional, default=10) : Nombre d'articles
- `offset` (int, optional, default=0) : Pagination
- `search` (string, optional) : Recherche full-text

**Exemple** :
```http
GET /api/blog.php?limit=6&offset=0
```

**Réponse** :
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": 1,
        "title": "Guide Complet des Tarifs d'Expédition",
        "slug": "guide-tarifs-expedition-internationale",
        "excerpt": "Découvrez comment sont calculés...",
        "author": "Équipe Colisselect",
        "publishedAt": "2025-10-01 09:00:00",
        "viewCount": 1250
      }
    ],
    "total": 25,
    "limit": 6,
    "offset": 0
  }
}
```

### 8.5 Rate Limiting

**Limites** :
- `/api/track.php` : 30 requêtes/minute/IP
- `/api/quote.php` : 10 requêtes/minute/IP
- Global : 100 requêtes/minute/IP

**Header Réponse** :
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 25
X-RateLimit-Reset: 1697372400
```

**Réponse 429 (Too Many Requests)** :
```json
{
  "success": false,
  "error": "Trop de requêtes. Veuillez réessayer dans 60 secondes."
}
```

---

## 9. Sécurité

### 9.1 Modèle de Menaces

#### 9.1.1 Menaces Identifiées

| ID | Menace | Probabilité | Impact | Priorité |
|----|--------|-------------|--------|----------|
| T-001 | Injection SQL | Moyenne | Critique | 🔴 Haute |
| T-002 | XSS (Cross-Site Scripting) | Haute | Moyen | 🟡 Moyenne |
| T-003 | CSRF | Moyenne | Moyen | 🟡 Moyenne |
| T-004 | Brute Force formulaires | Haute | Faible | 🟢 Basse |
| T-005 | Exposition données sensibles | Faible | Critique | 🟡 Moyenne |
| T-006 | DDoS | Moyenne | Moyen | 🟡 Moyenne |
| T-007 | Man-in-the-Middle | Faible | Critique | 🟡 Moyenne |

### 9.2 Mesures de Sécurité Implémentées

#### 9.2.1 Défense en Profondeur

**Couche 1 : Réseau**
- Firewall UFW (Ubuntu)
- Ports ouverts : 80 (redirect), 443 (HTTPS), 22 (SSH clé uniquement)
- Fail2ban pour bloquer IPs malveillantes

**Couche 2 : Transport**
- HTTPS obligatoire (Let's Encrypt SSL)
- TLS 1.3 minimum
- HSTS activé (Strict-Transport-Security header)

**Couche 3 : Application**
- Validation entrées (whitelist)
- Sanitization sorties (htmlspecialchars)
- Requêtes préparées PDO
- CSRF tokens
- Rate limiting

**Couche 4 : Données**
- Chiffrement DB au repos (optionnel, si données très sensibles)
- Backups chiffrés
- Hashing bcrypt pour mots de passe

#### 9.2.2 Checklist Sécurité

**PHP** :
- [ ] `display_errors = Off` en production
- [ ] `expose_php = Off` (masquer version PHP)
- [ ] `session.cookie_httponly = 1`
- [ ] `session.cookie_secure = 1` (HTTPS)
- [ ] `session.cookie_samesite = Strict`
- [ ] `open_basedir` configuré

**MySQL** :
- [ ] Utilisateur dédié avec privilèges minimaux (pas de DROP, ALTER en prod)
- [ ] Bind localhost uniquement (pas d'accès externe direct)
- [ ] Logs des slow queries activés

**LiteSpeed** :
- [ ] Module ModSecurity (WAF)
- [ ] Anti-DDoS intégré
- [ ] Compression Brotli

### 9.3 Gestion des Secrets

**Variables d'Environnement** :
```bash
# .env (jamais commité dans Git)
DB_PASSWORD=...
SMTP_PASSWORD=...
DHL_API_KEY=...
```

**Accès** :
```php
$dbPassword = getenv('DB_PASSWORD');
```

**Fichier `.gitignore`** :
```
.env
config/secrets.php
logs/
uploads/
```

### 9.4 Logs de Sécurité

**Événements Loggés** :
- Tentatives de connexion échouées
- Requêtes SQL invalides (possibles injections)
- Rate limit dépassé
- Erreurs 403/404 suspectes (scan de vulnérabilités)

**Exemple Log** :
```
[2025-10-15 14:23:45] SECURITY: Failed login attempt - IP: 192.168.1.100 - User: admin
[2025-10-15 14:25:12] SECURITY: Rate limit exceeded - IP: 203.0.113.5 - Endpoint: /api/quote.php
```

### 9.5 Plan de Réponse aux Incidents

1. **Détection** : Monitoring logs + alertes email
2. **Confinement** : Bloquer IP source (Fail2ban/Firewall)
3. **Éradication** : Patcher vulnérabilité
4. **Récupération** : Restaurer depuis backup si nécessaire
5. **Post-Mortem** : Analyser cause, documenter, améliorer

---

## 10. Performance et Scalabilité

### 10.1 Objectifs de Performance

| Métrique | Objectif | Mesure |
|----------|----------|--------|
| Time to First Byte (TTFB) | < 200ms | Server response time |
| First Contentful Paint (FCP) | < 1.5s | Lighthouse |
| Largest Contentful Paint (LCP) | < 2.5s | Core Web Vitals |
| Time to Interactive (TTI) | < 3.5s | Lighthouse |
| Total Page Size | < 2MB | Network tab |
| API Response Time | < 500ms | Custom monitoring |

### 10.2 Optimisations Mises en Œuvre

#### 10.2.1 Frontend

**HTML** :
- Sémantique pour SEO
- Minification production

**CSS** :
- Critical CSS inline pour above-the-fold
- Async load pour non-critical
- Minification et concatenation

**JavaScript** :
- Defer/async scripts non-critiques
- Minification
- Code splitting (si bundle)

**Images** :
- Formats modernes (WebP avec fallback JPEG)
- Responsive images (`srcset`, `sizes`)
- Lazy loading
- Compression ImageOptim

**Fonts** :
- Subset fonts (caractères utilisés uniquement)
- `font-display: swap`

#### 10.2.2 Backend

**PHP** :
- OPcache activé (cache bytecode)
- APCu pour données applicatives
- Autoload optimisé

**Base de Données** :
- Indexes sur colonnes fréquentes
- Query optimization (EXPLAIN)
- Connection pooling (persistantes)
- Pagination (LIMIT/OFFSET)

**Cache** :
- APCu pour services, destinations (TTL 1h)
- HTTP caching headers pour assets
- ETag pour validation cache

#### 10.2.3 Serveur

**LiteSpeed** :
- HTTP/3 (QUIC) si supporté
- Brotli compression (meilleure que Gzip)
- Keep-Alive connections
- Cache intégré LiteSpeed

**Système** :
- Kernel tuning (sysctl)
- Swap optimisé
- Logs rotation

### 10.3 Stratégie de Scalabilité

#### Phase 1 : Serveur Unique (0-1000 users/jour)

```
┌─────────────────────────┐
│   VPS Single Server     │
│  - LiteSpeed            │
│  - PHP-FPM              │
│  - MySQL                │
│  - APCu Cache           │
└─────────────────────────┘
```

**Capacité** : Suffisant pour trafic initial

#### Phase 2 : Optimisation (1000-5000 users/jour)

```
┌──────────────┐
│  LiteSpeed   │
│  + PHP-FPM   │
└──────┬───────┘
       │
┌──────▼────────┐
│  Redis Cache  │ (remplace APCu)
└──────┬────────┘
       │
┌──────▼────────┐
│  MySQL        │ (tuning avancé)
└───────────────┘
```

**Ajouts** :
- Redis pour cache distribué
- MySQL tuning (buffers, cache)
- CDN pour assets statiques (Cloudflare)

#### Phase 3 : Scaling Horizontal (5000+ users/jour)

```
       ┌─────────────┐
       │ Load Balancer│
       └──────┬──────┘
              │
     ┌────────┴────────┐
     │                 │
┌────▼────┐      ┌────▼────┐
│ Web 1   │      │ Web 2   │
│ PHP-FPM │      │ PHP-FPM │
└────┬────┘      └────┬────┘
     │                │
     └────────┬───────┘
              │
     ┌────────▼────────┐
     │  Redis Cluster  │
     └────────┬────────┘
              │
     ┌────────▼────────┐
     │ MySQL Primary   │
     │  + Replicas     │
     └─────────────────┘
```

**Ajouts** :
- Load balancer (HAProxy/Nginx)
- Multiples serveurs web (stateless)
- Redis cluster
- MySQL replication (read replicas)

### 10.4 Monitoring

**Outils** :
- **Uptime** : UptimeRobot (gratuit, alertes email)
- **Performance** : Google Lighthouse, WebPageTest
- **Logs** : Goaccess pour analytics logs
- **APM** : New Relic ou Datadog (si budget)

**Métriques Clés** :
- Requêtes/seconde
- Temps réponse moyen
- Taux d'erreur (5xx)
- Utilisation ressources (CPU, RAM, Disk I/O)

---

## 11. Analyse des Risques et Stratégies d'Atténuation

### 11.1 Risques Techniques

#### R-001 : Panne Serveur

**Description** : VPS unique = point de défaillance unique (SPOF)

**Probabilité** : Moyenne (99.5% uptime = 43h downtime/an)

**Impact** : Élevé (site inaccessible)

**Stratégies d'atténuation** :
- ✅ Backups automatiques quotidiens
- ✅ Procédure de restauration documentée et testée
- ✅ Monitoring avec alertes
- 🔄 Phase 2 : Serveur de secours (failover)

**Plan de Continuité** :
1. Alerte reçue (email/SMS)
2. Investigation (5-10 min)
3. Si hardware : migration vers nouveau VPS (30-60 min)
4. Restauration backup (10-20 min)
5. Tests fonctionnels (10 min)
6. **Downtime Total Estimé** : 1-2h

#### R-002 : Corruption Base de Données

**Description** : Perte ou corruption données (bug, erreur humaine, crash)

**Probabilité** : Faible

**Impact** : Critique

**Stratégies d'atténuation** :
- ✅ Backups quotidiens automatiques (3h AM)
- ✅ Rétention 30 jours
- ✅ Backups testés mensuellement
- ✅ Transactions pour opérations critiques
- ✅ InnoDB (crash recovery)

**Procédure Restauration** :
```bash
# Restaurer backup
mysql colisselect_db < backup_2025-10-15.sql

# Vérifier intégrité
mysqlcheck --check --all-databases

# Tester fonctionnalités critiques
```

#### R-003 : Vulnérabilité Sécurité

**Description** : Faille permettant accès non autorisé

**Probabilité** : Moyenne (web apps souvent ciblées)

**Impact** : Critique

**Stratégies d'atténuation** :
- ✅ Code review systématique
- ✅ Tests de sécurité (OWASP Top 10)
- ✅ Mises à jour régulières (PHP, MySQL, LiteSpeed)
- ✅ WAF (ModSecurity)
- ✅ Monitoring logs sécurité
- 🔄 Audit sécurité externe (annuel)

**Plan de Réponse** : Voir section 9.5

#### R-004 : Performance Dégradée

**Description** : Temps de réponse élevés, timeouts

**Causes Possibles** :
- Pic de trafic inattendu
- Requête DB lente non optimisée
- API externe en timeout

**Stratégies d'atténuation** :
- ✅ Cache agressif (APCu/Redis)
- ✅ Indexes DB optimisés
- ✅ Timeouts API externes (10s max)
- ✅ Graceful degradation (afficher message si API down)
- ✅ Monitoring temps réponse

**Procédure d'Urgence** :
1. Identifier goulot (logs, monitoring)
2. Cache additionnel si DB surchargée
3. Désactiver temporairement fonctions non-critiques
4. Scaling vertical (upgrade RAM/CPU) si nécessaire

### 11.2 Risques Fonctionnels

#### R-005 : API Logistique Indisponible

**Description** : DHL/FedEx API inaccessible → tracking impossible

**Probabilité** : Moyenne (APIs externes peuvent fail)

**Impact** : Moyen (fonctionnalité dégradée mais site opérationnel)

**Stratégies d'atténuation** :
- ✅ Timeout court (10s) pour ne pas bloquer
- ✅ Fallback : afficher dernier statut connu en DB
- ✅ Message utilisateur : "Dernière mise à jour : il y a 2h"
- ✅ Retry automatique (cron toutes les 30min)

**Code Exemple** :
```php
try {
    $apiStatus = $this->externalAPI->getStatus($tracking, $timeout = 10);
} catch (TimeoutException $e) {
    // Fallback sur DB
    $apiStatus = $shipment->getStatus(); // Dernier connu
    $this->logWarning("API timeout for tracking {$tracking}");
}
```

#### R-006 : Calcul Tarif Incorrect

**Description** : Bug dans logique tarifaire → devis erronés

**Probabilité** : Faible (si tests unitaires)

**Impact** : Élevé (perte financière ou insatisfaction client)

**Stratégies d'atténuation** :
- ✅ Tests unitaires pour `RateCalculator`
- ✅ Validation business rules
- ✅ Logs de tous les calculs (auditabilité)
- ✅ Revue manuelle devis > 1000€ (Phase 1)

**Tests** :
```php
public function testCalculateRate_Maritime_Europe() {
    $calculator = new RateCalculator();
    $price = $calculator->calculate(50, 'France', 'maritime');
    $this->assertEquals(125.00, $price); // 50kg × 2.50€ × 1.0 zone
}
```

### 11.3 Risques Projet

#### R-007 : Dérive Scope

**Description** : Ajout de fonctionnalités non prévues → retard livraison

**Probabilité** : Élevée

**Impact** : Moyen

**Stratégies d'atténuation** :
- ✅ Roadmap claire avec priorités (MVP vs Nice-to-Have)
- ✅ Validation changements avec stakeholders
- ✅ Versioning (v1.0 MVP, v1.1 améliorations)

**Scope MVP** :
- ✅ Présentation services
- ✅ Tracking basique
- ✅ Devis automatique
- ✅ Blog (3 articles minimum)
- ❌ Paiement en ligne (Phase 2)
- ❌ Espace client complet (Phase 2)
- ❌ Mobile app (Futur)

#### R-008 : Dépendance Personne Clé

**Description** : Développeur unique connaît toute l'architecture → risque si départ

**Probabilité** : Moyenne

**Impact** : Élevé

**Stratégies d'atténuation** :
- ✅ Documentation complète (ce document!)
- ✅ Code commenté
- ✅ Sessions de knowledge sharing
- ✅ Pair programming pour fonctions critiques
- ✅ Code standardisé (PSR) pour faciliter reprise

### 11.4 Matrice de Risques

```
Impact
  │
  │  R-002 ▲  R-003 ▲
  │  R-008 ▲
Élevé
  │
  │  R-001 ■  R-004 ■  R-006 ■
Moyen
  │  R-005 ■  R-007 ■
  │
Faible
  │
  └─────────────────────────►
    Faible  Moyenne  Élevée
              Probabilité

Légende:
▲ Risque Critique (action immédiate)
■ Risque Modéré (mitigation planifiée)
```

---

## 12. Plan de Déploiement

### 12.1 Environnements

#### 12.1.1 Développement (Local)

**Configuration** :
- OS : Ubuntu 22.04 (VM ou WSL2)
- Stack : LAMP (Apache local acceptable)
- DB : MySQL avec données de test
- Git : Branches features

**Outils** :
- PHPStorm ou VS Code
- Postman pour tests API
- MySQL Workbench

#### 12.1.2 Staging (Optionnel)

**Configuration** :
- Sous-domaine : `staging.colisselect.com`
- VPS identique à production (specs réduites OK)
- DB clone de production (anonymisée)

**Utilisation** :
- Tests pré-production
- Validation client
- Tests de performance

#### 12.1.3 Production

**Configuration** :
- Domaine : `www.colisselect.com`
- VPS : 4GB RAM, 2 vCores, 80GB SSD
- OS : Ubuntu 22.04 LTS
- Stack : LiteSpeed + PHP-FPM 8.1 + MySQL 8.0

### 12.2 Procédure de Déploiement

#### 12.2.1 Déploiement Initial (Go-Live)

**Préparation (J-7)** :
```bash
# 1. Provisionner VPS
# Via provider (DigitalOcean, Vultr, OVH, etc.)

# 2. Configuration serveur
ssh root@vps-ip
apt update && apt upgrade -y
apt install -y lsws php8.1-fpm mysql-server git

# 3. Sécurisation
ufw allow 22,80,443/tcp
ufw enable
mysql_secure_installation

# 4. Configuration LiteSpeed
# Installer certificat SSL (Let's Encrypt)
certbot --apache -d www.colisselect.com

# 5. Créer utilisateur déploiement
adduser deploy
usermod -aG www-data deploy
```

**Déploiement Code (J-1)** :
```bash
# 1. Clone repository
cd /var/www
git clone https://github.com/colisselect/website.git colisselect
cd colisselect

# 2. Installer dépendances
composer install --no-dev --optimize-autoloader

# 3. Configuration
cp .env.example .env
nano .env  # Remplir variables production

# 4. Permissions
chown -R deploy:www-data /var/www/colisselect
chmod -R 755 /var/www/colisselect
chmod -R 775 storage logs uploads

# 5. Base de données
mysql -u root -p
CREATE DATABASE colisselect_db;
CREATE USER 'colisselect_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL ON colisselect_db.* TO 'colisselect_user'@'localhost';
exit;

mysql -u colisselect_user -p colisselect_db < database/schema.sql

# 6. Tests smoke
curl -I https://www.colisselect.com
curl https://www.colisselect.com/api/track.php?tracking=TEST
```

**Go-Live (J-0)** :
```bash
# 1. Basculer DNS
# Pointer A record vers IP VPS (propagation 1-24h)

# 2. Activer monitoring
# Configurer UptimeRobot

# 3. Backup initial
mysqldump -u root -p colisselect_db > /backups/initial_$(date +%F).sql

# 4. Surveillance post-launch (48h)
tail -f /var/log/lsws/error.log
tail -f logs/app.log
```

#### 12.2.2 Déploiements Continus (Updates)

**Stratégie** : Blue-Green Deployment simplifié

```bash
# Script de déploiement (deploy.sh)
#!/bin/bash
set -e

echo "Starting deployment..."

# 1. Backup DB
mysqldump -u backup_user -p$DB_PASS colisselect_db > /backups/pre_deploy_$(date +%F_%H%M).sql

# 2. Activer mode maintenance
touch /var/www/colisselect/maintenance.flag

# 3. Pull latest code
cd /var/www/colisselect
git fetch origin
git checkout main
git pull origin main

# 4. Installer dépendances
composer install --no-dev --optimize-autoloader

# 5. Migrations DB (si nécessaire)
# php migrations/run.php

# 6. Clear cache
php -r "apcu_clear_cache();"

# 7. Restart PHP-FPM
systemctl restart php8.1-fpm

# 8. Désactiver maintenance
rm /var/www/colisselect/maintenance.flag

echo "Deployment completed successfully!"

# 9. Tests post-deployment
curl -f https://www.colisselect.com/health || exit 1
```

**Rollback** :
```bash
#!/bin/bash
# rollback.sh
echo "Rolling back to previous version..."

cd /var/www/colisselect
git reset --hard HEAD~1

# Restore DB if needed
# mysql -u root -p colisselect_db < /backups/pre_deploy_YYYY-MM-DD_HHMM.sql

systemctl restart php8.1-fpm
echo "Rollback completed!"
```

### 12.3 Checklist Go-Live

**Infrastructure** :
- [ ] VPS provisionné et sécurisé
- [ ] Firewall configuré (UFW)
- [ ] SSL/TLS activé (Let's Encrypt)
- [ ] DNS configuré et propagé
- [ ] Backups automatiques configurés

**Application** :
- [ ] Code déployé
- [ ] Variables d'environnement configurées
- [ ] Base de données initialisée
- [ ] Données de référence chargées
- [ ] Permissions fichiers correctes

**Tests** :
- [ ] Pages principales accessibles
- [ ] Tracking fonctionne
- [ ] Génération devis OK
- [ ] Blog affichable
- [ ] Formulaires validés
- [ ] API répond correctement
- [ ] Tests cross-browser (Chrome, Firefox, Safari)
- [ ] Tests mobile (responsive)

**Monitoring** :
- [ ] UptimeRobot configuré
- [ ] Alertes email configurées
- [ ] Google Analytics (optionnel)
- [ ] Logs rotés

**Documentation** :
- [ ] Procédure déploiement documentée
- [ ] Contacts d'urgence listés
- [ ] Plan de rollback testé

---

## 13. Maintenance et Évolution

### 13.1 Maintenance Préventive

#### 13.1.1 Tâches Quotidiennes

**Automatisées (Cron)** :
```cron
# /etc/cron.d/colisselect

# Backup DB (3h AM)
0 3 * * * backup_user /scripts/backup_db.sh

# Sync tracking avec API externes (toutes les 30min)
*/30 * * * * www-data /usr/bin/php /var/www/colisselect/cron/sync_tracking.php

# Nettoyage logs anciens (quotidien 4h AM)
0 4 * * * root find /var/www/colisselect/logs -mtime +30 -delete

# Nettoyage devis expirés (quotidien 5h AM)
0 5 * * * www-data /usr/bin/php /var/www/colisselect/cron/clean_expired_quotes.php
```

**Manuelles** :
- Vérification rapide monitoring (5 min)
- Review logs erreurs critiques

#### 13.1.2 Tâches Hebdomadaires

- [ ] Revue complète logs (app.log, security.log)
- [ ] Vérification backups (restauration test mensuelle)
- [ ] Analyse performance (Google Lighthouse)
- [ ] Review tickets support/bugs

#### 13.1.3 Tâches Mensuelles

- [ ] Mises à jour sécurité OS (`apt update && apt upgrade`)
- [ ] Mise à jour PHP/MySQL (versions mineures)
- [ ] Optimisation DB (`OPTIMIZE TABLE`, `ANALYZE TABLE`)
- [ ] Revue métriques performance (tendances)
- [ ] Test restauration backup complet

#### 13.1.4 Tâches Trimestrielles

- [ ] Audit sécurité (scan vulnérabilités)
- [ ] Revue architecture (scalabilité)
- [ ] Nettoyage code (refactoring)
- [ ] Formation équipe sur nouveautés

### 13.2 Monitoring et Alertes

**UptimeRobot** :
- Checks HTTP toutes les 5 min
- Alertes email si down > 2 checks consécutifs
- SMS pour alertes critiques (optionnel)

**Custom Health Check** :
```php
// /health.php
header('Content-Type: application/json');

$checks = [
    'database' => checkDatabase(),
    'cache' => checkCache(),
    'disk_space' => checkDiskSpace(),
    'php_version' => phpversion()
];

$healthy = array_reduce($checks, fn($carry, $item) => $carry && $item !== false, true);

http_response_code($healthy ? 200 : 503);
echo json_encode([
    'status' => $healthy ? 'healthy' : 'unhealthy',
    'checks' => $checks,
    'timestamp' => time()
]);

function checkDatabase() {
    try {
        $db = Database::getInstance();
        $db->query("SELECT 1");
        return true;
    } catch (Exception $e) {
        return false;
    }
}
// ...
```

### 13.3 Plan d'Évolution

#### Roadmap Phase 1 (MVP) - Mois 1-2

- [x] Architecture définie
- [ ] Développement composants core
- [ ] Tests unitaires
- [ ] Déploiement production
- [ ] Go-live

**Fonctionnalités** :
- Présentation services
- Tracking basique
- Génération devis
- Blog (5 articles minimum)
- Témoignages (statiques)

#### Roadmap Phase 2 (Améliorations) - Mois 3-6

**Fonctionnalités Ajoutées** :
- [ ] Espace client (authentification)
- [ ] Historique envois par client
- [ ] Notifications email automatiques (statut changé)
- [ ] Export devis PDF
- [ ] Dashboard admin (CMS léger)
- [ ] Multilingue (FR/EN)

**Optimisations** :
- [ ] Migration cache APCu → Redis
- [ ] CDN pour assets (Cloudflare)
- [ ] Optimisation images (WebP)
- [ ] Service Worker (PWA basic)

#### Roadmap Phase 3 (Scaling) - Mois 6-12

**Fonctionnalités** :
- [ ] Paiement en ligne (Stripe)
- [ ] API publique (pour partenaires)
- [ ] Application mobile (React Native)
- [ ] Chat support (live)

**Infrastructure** :
- [ ] Load balancer
- [ ] Serveurs multiples
- [ ] MySQL replication
- [ ] Monitoring avancé (APM)

### 13.4 Procédure de Hotfix

**Situation** : Bug critique en production nécessitant correction immédiate

```bash
# 1. Créer branche hotfix
git checkout -b hotfix/fix-tracking-bug main

# 2. Corriger le bug
# ... éditer fichiers ...

# 3. Commit et push
git add .
git commit -m "Hotfix: Correct tracking API response format"
git push origin hotfix/fix-tracking-bug

# 4. Déployer directement en prod (exceptionnel)
ssh deploy@production
cd /var/www/colisselect
git fetch origin
git checkout hotfix/fix-tracking-bug
systemctl restart php8.1-fpm

# 5. Tests rapides
curl https://www.colisselect.com/api/track.php?tracking=TEST

# 6. Merge dans main après validation
git checkout main
git merge hotfix/fix-tracking-bug
git push origin main
git branch -d hotfix/fix-tracking-bug
```

---

## 14. Conclusion

### 14.1 Synthèse

Ce document d'architecture définit une solution **pragmatique et évolutive** pour le site web Colisselect, équilibrant :

✅ **Simplicité** : Stack classique (PHP/MySQL) maîtrisable par petite équipe  
✅ **Performance** : Cache, optimisations frontend/backend, serveur moderne (LiteSpeed)  
✅ **Sécurité** : Défense en profondeur, best practices appliquées  
✅ **Flexibilité** : Code custom permettant adaptations futures  
✅ **Coût** : VPS unique suffisant pour Phase 1, scaling possible  

### 14.2 Décisions Architecturales Clés

| Décision | Justification |
|----------|---------------|
| **Client-Serveur 3-tier** | Séparation responsabilités, pattern éprouvé |
| **PHP Custom (pas CMS)** | Flexibilité maximale, pas de bloat |
| **MySQL 8.0** | Fiabilité, performance, support InnoDB |
| **LiteSpeed** | Performance supérieure Apache, HTTP/3 |
| **APCu Cache** | Simple, efficace pour VPS unique |
| **REST API JSON** | Standard, facilité intégration |

### 14.3 Risques Résiduels Acceptés

- **SPOF Serveur** : Mitigé par backups, acceptable Phase 1
- **Pas de HA** : Downtime potentiel 1-2h en cas panne, acceptable pour PME
- **Scalabilité limitée initialement** : Architecture permet évolution Phase 2/3

### 14.4 Prochaines Étapes

1. **Validation** : Review architecture par équipe + stakeholders
2. **Setup Environnement** : Provisionner dev environment
3. **Sprint 1** : Développer composants core (Shipment, Quote)
4. **Sprint 2** : Frontend + intégrations API
5. **Sprint 3** : Tests, optimisations, documentation utilisateur
6. **Go-Live** : Déploiement production selon plan

### 14.5 Critères de Succès

**Techniques** :
- ✅ Temps chargement < 3s
- ✅ 0 erreurs critiques 48h post-launch
- ✅ Uptime > 99% premier mois

**Fonctionnels** :
- ✅ 100% fonctionnalités MVP opérationnelles
- ✅ Tracking temps réel fonctionnel
- ✅ Génération devis précise et rapide

**Business** :
- ✅ 50+ devis générés premier mois
- ✅ Taux conversion visiteurs → devis > 5%
- ✅ Feedback client positif (NPS > 50)

---

## 15. Annexes

### 15.1 Glossaire

| Terme | Définition |
|-------|------------|
| **APCu** | Alternative PHP Cache User, système de cache en mémoire |
| **CSRF** | Cross-Site Request Forgery, attaque forçant utilisateur à exécuter actions non voulues |
| **HSTS** | HTTP Strict Transport Security, force connexions HTTPS |
| **LiteSpeed** | Serveur web haute performance, alternative Apache |
| **MVC** | Model-View-Controller, pattern architectural |
| **PDO** | PHP Data Objects, interface d'accès DB avec requêtes préparées |
| **PSR** | PHP Standards Recommendations, conventions code PHP |
| **REST** | Representational State Transfer, style d'architecture API |
| **TTL** | Time To Live, durée de vie cache |
| **VPS** | Virtual Private Server, serveur virtuel dédié |
| **XSS** | Cross-Site Scripting, injection code malicieux |

### 15.2 Références

**Documentation Technique** :
- PHP 8.1 : https://www.php.net/docs.php
- MySQL 8.0 : https://dev.mysql.com/doc/
- LiteSpeed : https://docs.litespeedtech.com/
- PlantUML : https://plantuml.com/

**Sécurité** :
- OWASP Top 10 : https://owasp.org/www-project-top-ten/
- PHP Security Guide : https://phptherightway.com/#security

**Performance** :
- Google Web Vitals : https://web.dev/vitals/
- WebPageTest : https://www.webpagetest.org/

**Standards** :
- PSR Standards : https://www.php-fig.org/psr/

### 15.3 Contacts et Responsabilités

| Rôle | Nom | Responsabilités |
|------|-----|-----------------|
| **Architecte Lead** | [Nom] | Décisions architecturales, revue code |
| **Dev Backend** | [Nom] | Développement PHP, API, DB |
| **Dev Frontend** | [Nom] | HTML/CSS/JS, intégration |
| **DevOps** | [Nom] | Déploiement, monitoring, backups |
| **Product Owner** | [Nom] | Priorisation features, validation |

**Contacts d'Urgence** :
- Production Down : [Téléphone DevOps]
- Sécurité : [Email Security Team]
- Support Client : support@colisselect.com

### 15.4 Historique des Versions

| Version | Date | Auteur | Modifications |
|---------|------|--------|---------------|
| 1.0 | 2025-10-15 | Équipe Dev | Version initiale complète |

---

**Fin du Document**

*Ce document est un livrable vivant et sera mis à jour au fur et à mesure de l'évolution du projet.*
