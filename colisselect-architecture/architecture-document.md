# Document d'Architecture : Conception d'un Site Web pour Colisselect

## Table des Matières
1. [Analyse des Besoins](#1-analyse-des-besoins)
2. [Choix de l'Architecture](#2-choix-de-larchitecture)
3. [Définition des Composants et des Couches](#3-définition-des-composants-et-des-couches)
4. [Conception de Schémas et Diagrammes](#4-conception-de-schémas-et-diagrammes)
5. [Documentation de l'Architecture](#5-documentation-de-larchitecture)
6. [Analyse des Risques](#6-analyse-des-risques)

---

## 1. Analyse des Besoins

### 1.1 Besoins Fonctionnels

#### Services de Base
- **Présentation des Services** : Affichage des services d'expédition (maritime, aérien, porte-à-porte)
- **Système de Tracking** : Suivi en temps réel des envois via numéro de tracking
- **Générateur de Devis** : Calcul automatique des tarifs basé sur poids, dimensions, destination
- **Gestion des Tarifs** : Affichage des tarifs compétitifs par service et destination

#### Contenu et Engagement
- **Blog Éducatif** : Publication d'articles avec système de preview et catégorisation
- **Témoignages Clients** : Affichage et gestion des retours clients pour renforcer la crédibilité
- **Contact et Support** : Formulaires de contact et demandes d'information

#### Gestion Utilisateurs
- **Visiteurs Anonymes** : Accès aux informations publiques et génération de devis
- **Clients Enregistrés** : Accès au tracking personnalisé et historique des envois

### 1.2 Besoins Non Fonctionnels

#### Performance et Scalabilité
- **Charge Cible** : Jusqu'à 1000 visites/jour avec pics occasionnels
- **Temps de Réponse** : Chargement des pages < 3 secondes sur connexions lentes
- **Optimisation** : Caching statique, compression des ressources, lazy loading

#### Sécurité
- **Chiffrement** : HTTPS obligatoire pour toutes les communications
- **Protection Formulaires** : Protection CSRF, validation côté serveur
- **Données Sensibles** : Chiffrement des informations de tracking et clients

#### Fiabilité et Disponibilité
- **Uptime** : Objectif 99.5% de disponibilité
- **Sauvegarde** : Backup automatique quotidien des données
- **Récupération** : Plan de reprise d'activité en cas de panne

#### Usabilité
- **Responsive Design** : Compatible mobile, tablette, desktop
- **Accessibilité** : Conformité aux standards WCAG 2.1 niveau AA
- **Multilingue** : Support français/anglais (extensible)

#### Maintenabilité
- **Code Modulaire** : Architecture en composants réutilisables
- **Documentation** : Code commenté et documentation technique
- **Versioning** : Contrôle de version avec Git

### 1.3 Contraintes Techniques

#### Budget et Infrastructure
- **Hébergement** : VPS unique avec ressources limitées
- **Technologies** : Stack LAMP classique (Linux, Apache/LiteSpeed, MySQL, PHP)
- **Équipe** : 2-3 développeurs avec compétences full-stack

#### Intégrations
- **APIs Logistiques** : Intégration avec transporteurs (DHL, FedEx, UPS)
- **Paiement** : Système de paiement sécurisé (PayPal, Stripe)
- **Géolocalisation** : Services de calcul de distance et zones

---

## 2. Choix de l'Architecture

### 2.1 Style Architectural Retenu

**Architecture Client-Serveur en Couches avec Approche MVC Simplifiée**

Cette architecture combine :
- **Frontend** : Interface utilisateur responsive (HTML5/CSS3/JavaScript)
- **Backend** : Logique métier en PHP avec pattern MVC léger
- **Base de Données** : MySQL pour la persistance des données

### 2.2 Justification du Choix

#### Comparaison des Alternatives

| Critère | Custom PHP/JS | Framework Full-Stack | CMS (WordPress) | SPA (React/Vue) |
|---------|---------------|---------------------|-----------------|-----------------|
| Complexité | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| Coût | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| Performance | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| Flexibilité | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ |
| Maintenance | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |

#### Avantages de l'Approche Choisie
- **Simplicité** : Code custom facile à comprendre et maintenir
- **Performance** : Pas de surcharge framework, optimisation ciblée
- **Coût** : Aucune licence, hébergement standard
- **Contrôle Total** : Flexibilité maximale pour les besoins spécifiques
- **Évolutivité** : Base solide pour futures extensions

### 2.3 Architecture Technique

```
┌─────────────────────────────────────────────────────────┐
│                    COUCHE PRÉSENTATION                  │
├─────────────────────────────────────────────────────────┤
│  HTML5/CSS3/JavaScript (jQuery) + Responsive Design    │
│  • Interface utilisateur                               │
│  • Validation côté client                              │
│  • Interactions AJAX                                   │
└─────────────────────────────────────────────────────────┘
                              ↕ HTTP/HTTPS
┌─────────────────────────────────────────────────────────┐
│                   COUCHE APPLICATION                    │
├─────────────────────────────────────────────────────────┤
│              PHP (MVC Pattern Simplifié)               │
│  • Contrôleurs (routing, validation)                   │
│  • Modèles (logique métier)                           │
│  • Services (APIs externes, email)                     │
└─────────────────────────────────────────────────────────┘
                              ↕ PDO/MySQLi
┌─────────────────────────────────────────────────────────┐
│                    COUCHE DONNÉES                       │
├─────────────────────────────────────────────────────────┤
│                      MySQL Database                     │
│  • Tables métier (shipments, quotes, users)           │
│  • Configuration (rates, services)                     │
│  • Contenu (blog, testimonials)                       │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Définition des Composants et des Couches

### 3.1 Composants Principaux

#### Module Introduction et Services
**Responsabilité** : Présentation de l'entreprise et des services d'expédition
- Contenu statique optimisé SEO
- Galerie d'images et vidéos
- Formulaire de contact rapide

#### Module Tracking
**Responsabilité** : Suivi des envois en temps réel
- Interface de recherche par numéro
- Affichage du statut et historique
- Notifications automatiques

#### Module Devis
**Responsabilité** : Génération de devis personnalisés
- Formulaire multi-étapes
- Calcul en temps réel
- Sauvegarde et envoi par email

#### Module Blog et Témoignages
**Responsabilité** : Gestion du contenu éditorial
- Système de publication
- Catégorisation et recherche
- Modération des commentaires

#### Module Administration
**Responsabilité** : Gestion back-office
- Dashboard analytique
- Gestion des contenus
- Configuration système

### 3.2 Architecture en Couches

#### Couche Présentation (Frontend)
```javascript
// Structure des composants frontend
const ColisselectApp = {
    // Modules principaux
    tracking: new TrackingModule(),
    quotes: new QuoteModule(),
    blog: new BlogModule(),
    
    // Services communs
    api: new ApiService(),
    validator: new FormValidator(),
    ui: new UIManager()
};
```

**Responsabilités** :
- Rendu de l'interface utilisateur
- Gestion des interactions utilisateur
- Validation côté client
- Communication avec le backend via AJAX

#### Couche Logique Métier (Backend PHP)
```php
// Architecture MVC simplifiée
class Application {
    private $router;
    private $database;
    private $config;
    
    public function __construct() {
        $this->router = new Router();
        $this->database = new DatabaseManager();
        $this->config = new ConfigManager();
    }
    
    public function run() {
        $this->router->dispatch();
    }
}
```

**Responsabilités** :
- Traitement de la logique métier
- Validation des données
- Gestion de l'authentification
- Intégration avec APIs externes

#### Couche Accès aux Données (MySQL)
```sql
-- Structure de base optimisée
CREATE TABLE shipments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tracking_number VARCHAR(50) UNIQUE NOT NULL,
    status ENUM('pending', 'in_transit', 'delivered') NOT NULL,
    origin VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Responsabilités** :
- Stockage persistant des données
- Intégrité référentielle
- Optimisation des requêtes
- Sauvegarde et récupération

### 3.3 Interactions entre Couches

#### Flux de Données - Exemple Tracking
1. **Utilisateur** saisit un numéro de tracking
2. **Frontend** valide le format et envoie requête AJAX
3. **Contrôleur PHP** reçoit et valide la requête
4. **Modèle** interroge la base de données
5. **Base de Données** retourne les informations
6. **Contrôleur** formate la réponse JSON
7. **Frontend** affiche les résultats à l'utilisateur

---

## 4. Conception de Schémas et Diagrammes

### 4.1 Diagramme de Classes (Modèle de Données)

```plantuml
@startuml
class User {
    +int id
    +string email
    +string password_hash
    +string first_name
    +string last_name
    +datetime created_at
    +datetime updated_at
    --
    +authenticate(password): bool
    +getShipments(): Shipment[]
}

class Shipment {
    +int id
    +string tracking_number
    +string status
    +string origin
    +string destination
    +decimal weight
    +decimal declared_value
    +int user_id
    +datetime created_at
    +datetime updated_at
    --
    +updateStatus(status): void
    +getTrackingHistory(): TrackingEvent[]
}

class TrackingEvent {
    +int id
    +int shipment_id
    +string status
    +string location
    +string description
    +datetime event_date
    --
    +getShipment(): Shipment
}

class Quote {
    +int id
    +string origin
    +string destination
    +decimal weight
    +decimal dimensions
    +string service_type
    +decimal price
    +datetime valid_until
    +string email
    +datetime created_at
    --
    +isValid(): bool
    +calculatePrice(): decimal
}

class BlogPost {
    +int id
    +string title
    +string slug
    +text content
    +string category
    +boolean published
    +datetime published_at
    +datetime created_at
    +datetime updated_at
    --
    +getUrl(): string
    +getExcerpt(length): string
}

class Testimonial {
    +int id
    +string client_name
    +string company
    +text content
    +int rating
    +boolean approved
    +datetime created_at
    --
    +isApproved(): bool
}

User ||--o{ Shipment
Shipment ||--o{ TrackingEvent
@enduml
```

### 4.2 Diagramme de Séquence - Génération de Devis

```plantuml
@startuml
actor Utilisateur
participant "Frontend JS" as Frontend
participant "Quote Controller" as Controller
participant "Quote Model" as Model
participant "Rate Service" as RateService
participant "Database" as DB
participant "Email Service" as Email

Utilisateur -> Frontend: Remplit formulaire devis
activate Frontend

Frontend -> Frontend: Validation côté client
Frontend -> Controller: POST /api/quotes (données)
activate Controller

Controller -> Controller: Validation serveur
Controller -> Model: createQuote(data)
activate Model

Model -> RateService: calculateRate(origin, destination, weight)
activate RateService
RateService -> RateService: Consulte tarifs base
RateService -> Model: Retourne prix calculé
deactivate RateService

Model -> DB: INSERT quote
activate DB
DB -> Model: Confirmation insertion
deactivate DB

Model -> Controller: Retourne quote avec ID
deactivate Model

Controller -> Email: sendQuoteEmail(quote)
activate Email
Email -> Email: Génère template
Email -> Utilisateur: Email avec devis
deactivate Email

Controller -> Frontend: JSON response (quote_id, price)
deactivate Controller

Frontend -> Utilisateur: Affiche devis + confirmation
deactivate Frontend
@enduml
```

### 4.3 Diagramme de Déploiement

```plantuml
@startuml
node "VPS Server" {
    node "Web Server (LiteSpeed)" {
        component "Static Files" as Static
        component "PHP Runtime" as PHP
    }
    
    node "Database Server" {
        database "MySQL" as DB
    }
    
    node "File System" {
        folder "Logs" as Logs
        folder "Uploads" as Uploads
        folder "Cache" as Cache
    }
}

cloud "External Services" {
    component "Email Service (SMTP)" as SMTP
    component "Logistics APIs" as APIs
    component "Payment Gateway" as Payment
}

actor "Client Browser" as Browser
actor "Mobile App" as Mobile
actor "Admin Panel" as Admin

Browser --> Static : HTTPS
Browser --> PHP : HTTPS/AJAX
Mobile --> PHP : HTTPS/API
Admin --> PHP : HTTPS

PHP --> DB : PDO/MySQL
PHP --> SMTP : SMTP
PHP --> APIs : HTTP/REST
PHP --> Payment : HTTPS/API

PHP --> Logs : Write
PHP --> Uploads : Read/Write
PHP --> Cache : Read/Write
@enduml
```

### 4.4 Diagramme de Composants

```plantuml
@startuml
package "Frontend Layer" {
    component "HTML/CSS Templates" as Templates
    component "JavaScript Modules" as JSModules
    component "AJAX Handler" as AJAX
}

package "Backend Layer" {
    component "Router" as Router
    component "Controllers" as Controllers
    component "Models" as Models
    component "Services" as Services
}

package "Data Layer" {
    component "Database Abstraction" as DAL
    database "MySQL Database" as MySQL
}

package "External Integrations" {
    component "Email Service" as EmailSvc
    component "Logistics APIs" as LogisticsAPI
    component "Payment Gateway" as PaymentSvc
}

Templates --> JSModules
JSModules --> AJAX
AJAX --> Router : HTTP/HTTPS

Router --> Controllers
Controllers --> Models
Controllers --> Services

Models --> DAL
DAL --> MySQL

Services --> EmailSvc
Services --> LogisticsAPI
Services --> PaymentSvc
@enduml
```

---

## 5. Documentation de l'Architecture

### 5.1 Patterns et Principes Appliqués

#### Pattern MVC Simplifié
- **Modèle** : Gestion des données et logique métier
- **Vue** : Templates HTML avec injection de données
- **Contrôleur** : Orchestration des requêtes et réponses

#### Principes SOLID
- **Single Responsibility** : Chaque classe a une responsabilité unique
- **Open/Closed** : Extension par héritage, modification minimale
- **Dependency Inversion** : Injection de dépendances pour les services

#### Pattern Repository
```php
interface ShipmentRepositoryInterface {
    public function findByTrackingNumber(string $trackingNumber): ?Shipment;
    public function save(Shipment $shipment): void;
    public function findByUser(User $user): array;
}

class MySQLShipmentRepository implements ShipmentRepositoryInterface {
    // Implémentation MySQL spécifique
}
```

### 5.2 Structure des Fichiers

```
colisselect/
├── public/                 # Point d'entrée web
│   ├── index.php          # Bootstrap application
│   ├── assets/            # CSS, JS, images
│   └── .htaccess          # Configuration Apache
├── src/                   # Code source PHP
│   ├── Controllers/       # Contrôleurs MVC
│   ├── Models/           # Modèles métier
│   ├── Services/         # Services externes
│   ├── Repositories/     # Accès aux données
│   └── Config/           # Configuration
├── templates/             # Templates HTML
│   ├── layouts/          # Layouts de base
│   └── pages/            # Pages spécifiques
├── database/              # Scripts SQL
│   ├── migrations/       # Évolution schéma
│   └── seeds/            # Données de test
├── tests/                 # Tests unitaires
└── vendor/                # Dépendances Composer
```

### 5.3 Configuration et Environnements

#### Configuration Centralisée
```php
// config/app.php
return [
    'database' => [
        'host' => $_ENV['DB_HOST'] ?? 'localhost',
        'name' => $_ENV['DB_NAME'] ?? 'colisselect',
        'user' => $_ENV['DB_USER'] ?? 'root',
        'pass' => $_ENV['DB_PASS'] ?? ''
    ],
    'email' => [
        'smtp_host' => $_ENV['SMTP_HOST'],
        'smtp_user' => $_ENV['SMTP_USER'],
        'smtp_pass' => $_ENV['SMTP_PASS']
    ],
    'apis' => [
        'dhl_key' => $_ENV['DHL_API_KEY'],
        'fedex_key' => $_ENV['FEDEX_API_KEY']
    ]
];
```

#### Environnements Multiples
- **Development** : Debugging activé, cache désactivé
- **Staging** : Environnement de test proche production
- **Production** : Optimisations activées, logs minimaux

---

## 6. Analyse des Risques

### 6.1 Risques Techniques

#### Scalabilité
**Risque** : Augmentation du trafic au-delà des capacités serveur
**Probabilité** : Moyenne
**Impact** : Élevé

**Stratégies d'Atténuation** :
- Mise en place de caching (Redis/Memcached)
- Optimisation des requêtes SQL avec index
- CDN pour les ressources statiques
- Monitoring des performances avec alertes

#### Sécurité
**Risque** : Attaques par injection SQL, XSS, CSRF
**Probabilité** : Élevée
**Impact** : Critique

**Stratégies d'Atténuation** :
- Utilisation de requêtes préparées (PDO)
- Validation et échappement de toutes les entrées
- Tokens CSRF sur tous les formulaires
- HTTPS obligatoire avec certificats SSL
- Audit de sécurité régulier

#### Disponibilité
**Risque** : Panne serveur ou base de données
**Probabilité** : Faible
**Impact** : Élevé

**Stratégies d'Atténuation** :
- Sauvegardes automatiques quotidiennes
- Monitoring 24/7 avec alertes SMS/Email
- Plan de reprise d'activité documenté
- Réplication de base de données (si budget permet)

### 6.2 Risques Fonctionnels

#### Intégrations APIs
**Risque** : Indisponibilité des APIs de transporteurs
**Probabilité** : Moyenne
**Impact** : Moyen

**Stratégies d'Atténuation** :
- Système de fallback avec données en cache
- Timeout et retry automatiques
- Notifications admin en cas d'échec
- Contrats SLA avec fournisseurs

#### Performance
**Risque** : Lenteur sur connexions mobiles/lentes
**Probabilité** : Élevée
**Impact** : Moyen

**Stratégies d'Atténuation** :
- Optimisation images (WebP, compression)
- Minification CSS/JS
- Lazy loading des contenus
- Progressive Web App (PWA) pour mobile

### 6.3 Risques Organisationnels

#### Ressources Humaines
**Risque** : Départ d'un développeur clé
**Probabilité** : Moyenne
**Impact** : Moyen

**Stratégies d'Atténuation** :
- Documentation complète du code
- Partage des connaissances en équipe
- Code review systématique
- Formation croisée des développeurs

#### Budget
**Risque** : Dépassement des coûts d'infrastructure
**Probabilité** : Faible
**Impact** : Moyen

**Stratégies d'Atténuation** :
- Monitoring des coûts en temps réel
- Architecture évolutive par étapes
- Négociation de tarifs dégressifs
- Plan B avec hébergement alternatif

### 6.4 Plan de Continuité

#### Procédures d'Urgence
1. **Détection** : Monitoring automatique + alertes
2. **Escalade** : Notification équipe technique sous 15 minutes
3. **Diagnostic** : Identification cause racine sous 30 minutes
4. **Résolution** : Correction ou activation plan de secours
5. **Communication** : Information clients via status page

#### Métriques de Surveillance
- **Disponibilité** : > 99.5% uptime mensuel
- **Performance** : Temps réponse < 3 secondes
- **Erreurs** : Taux d'erreur < 0.1%
- **Sécurité** : Zéro incident de sécurité critique

---

## Conclusion

Cette architecture propose une solution équilibrée entre simplicité, performance et évolutivité pour le site web Colisselect. L'approche custom permet un contrôle total sur les fonctionnalités tout en respectant les contraintes budgétaires et techniques.

Les choix technologiques (PHP/MySQL/JavaScript) garantissent une maintenance aisée par une équipe réduite, tout en offrant les performances nécessaires pour les besoins actuels et futurs de l'entreprise.

La documentation détaillée et les diagrammes fournis permettront une implémentation structurée et une évolution maîtrisée du système.