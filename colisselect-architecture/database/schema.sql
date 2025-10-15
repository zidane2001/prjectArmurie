-- =====================================================
-- Schéma de Base de Données Colisselect
-- Version: 1.0
-- Date: 2025-10-15
-- Description: Structure complète pour site d'expédition
-- =====================================================

-- Configuration de base
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS `colisselect` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `colisselect`;

-- =====================================================
-- TABLES DE CONFIGURATION
-- =====================================================

-- Table des pays
CREATE TABLE `countries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` char(2) NOT NULL COMMENT 'Code ISO 3166-1 alpha-2',
  `continent` varchar(50) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `base_rate_multiplier` decimal(5,2) NOT NULL DEFAULT 1.00,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_countries_code` (`code`),
  KEY `idx_countries_active` (`active`),
  KEY `idx_countries_continent` (`continent`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des villes
CREATE TABLE `cities` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `country_id` int(11) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_cities_country` (`country_id`),
  KEY `idx_cities_active` (`active`),
  KEY `idx_cities_postal_code` (`postal_code`),
  CONSTRAINT `fk_cities_country` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des paramètres système
CREATE TABLE `settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `key` varchar(100) NOT NULL,
  `value` text NOT NULL,
  `type` enum('string','integer','float','boolean','json') NOT NULL DEFAULT 'string',
  `description` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settings_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLES UTILISATEURS
-- =====================================================

-- Table des utilisateurs
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `company` varchar(150) DEFAULT NULL,
  `role` enum('customer','admin','operator') NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `email_verification_token` varchar(100) DEFAULT NULL,
  `password_reset_token` varchar(100) DEFAULT NULL,
  `password_reset_expires` timestamp NULL DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_active` (`is_active`),
  KEY `idx_users_email_verification` (`email_verification_token`),
  KEY `idx_users_password_reset` (`password_reset_token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des sessions utilisateurs
CREATE TABLE `user_sessions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `session_id` varchar(128) NOT NULL,
  `user_id` int(11) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` timestamp NOT NULL,
  `last_activity` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sessions_session_id` (`session_id`),
  KEY `fk_sessions_user` (`user_id`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLES EXPÉDITION
-- =====================================================

-- Table des envois
CREATE TABLE `shipments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tracking_number` varchar(50) NOT NULL,
  `status` enum('pending','picked_up','in_transit','out_for_delivery','delivered','exception','returned') NOT NULL DEFAULT 'pending',
  `service_type` enum('standard','express','overnight','international','maritime') NOT NULL DEFAULT 'standard',
  `origin_address` text NOT NULL,
  `destination_address` text NOT NULL,
  `origin_country_id` int(11) NOT NULL,
  `destination_country_id` int(11) NOT NULL,
  `origin_city_id` int(11) DEFAULT NULL,
  `destination_city_id` int(11) DEFAULT NULL,
  `weight` decimal(8,3) NOT NULL COMMENT 'Poids en kg',
  `length` decimal(8,2) NOT NULL COMMENT 'Longueur en cm',
  `width` decimal(8,2) NOT NULL COMMENT 'Largeur en cm',
  `height` decimal(8,2) NOT NULL COMMENT 'Hauteur en cm',
  `declared_value` decimal(10,2) DEFAULT NULL COMMENT 'Valeur déclarée en EUR',
  `shipping_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `insurance_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `currency` char(3) NOT NULL DEFAULT 'EUR',
  `user_id` int(11) DEFAULT NULL,
  `sender_name` varchar(150) NOT NULL,
  `sender_email` varchar(255) NOT NULL,
  `sender_phone` varchar(20) DEFAULT NULL,
  `recipient_name` varchar(150) NOT NULL,
  `recipient_email` varchar(255) DEFAULT NULL,
  `recipient_phone` varchar(20) DEFAULT NULL,
  `pickup_date` timestamp NULL DEFAULT NULL,
  `estimated_delivery` timestamp NULL DEFAULT NULL,
  `actual_delivery` timestamp NULL DEFAULT NULL,
  `signature_required` tinyint(1) NOT NULL DEFAULT 0,
  `saturday_delivery` tinyint(1) NOT NULL DEFAULT 0,
  `insurance_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `special_instructions` text DEFAULT NULL,
  `external_tracking_number` varchar(100) DEFAULT NULL COMMENT 'Numéro tracking transporteur externe',
  `carrier_name` varchar(100) DEFAULT NULL COMMENT 'Nom du transporteur',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shipments_tracking` (`tracking_number`),
  KEY `fk_shipments_user` (`user_id`),
  KEY `fk_shipments_origin_country` (`origin_country_id`),
  KEY `fk_shipments_destination_country` (`destination_country_id`),
  KEY `fk_shipments_origin_city` (`origin_city_id`),
  KEY `fk_shipments_destination_city` (`destination_city_id`),
  KEY `idx_shipments_status` (`status`),
  KEY `idx_shipments_service_type` (`service_type`),
  KEY `idx_shipments_sender_email` (`sender_email`),
  KEY `idx_shipments_external_tracking` (`external_tracking_number`),
  KEY `idx_shipments_pickup_date` (`pickup_date`),
  KEY `idx_shipments_estimated_delivery` (`estimated_delivery`),
  CONSTRAINT `fk_shipments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_shipments_origin_country` FOREIGN KEY (`origin_country_id`) REFERENCES `countries` (`id`),
  CONSTRAINT `fk_shipments_destination_country` FOREIGN KEY (`destination_country_id`) REFERENCES `countries` (`id`),
  CONSTRAINT `fk_shipments_origin_city` FOREIGN KEY (`origin_city_id`) REFERENCES `cities` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_shipments_destination_city` FOREIGN KEY (`destination_city_id`) REFERENCES `cities` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des événements de tracking
CREATE TABLE `tracking_events` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `shipment_id` int(11) NOT NULL,
  `status` varchar(50) NOT NULL,
  `location` varchar(200) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `event_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `event_type` enum('status_change','location_update','delivery_attempt','exception','note') NOT NULL DEFAULT 'status_change',
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `created_by` enum('system','api','admin','customer') NOT NULL DEFAULT 'system',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_tracking_events_shipment` (`shipment_id`),
  KEY `idx_tracking_events_date` (`event_date`),
  KEY `idx_tracking_events_status` (`status`),
  CONSTRAINT `fk_tracking_events_shipment` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLES DEVIS
-- =====================================================

-- Table des devis
CREATE TABLE `quotes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `quote_number` varchar(50) NOT NULL,
  `origin_country` varchar(100) NOT NULL,
  `origin_city` varchar(100) DEFAULT NULL,
  `destination_country` varchar(100) NOT NULL,
  `destination_city` varchar(100) DEFAULT NULL,
  `weight` decimal(8,3) NOT NULL,
  `length` decimal(8,2) NOT NULL,
  `width` decimal(8,2) NOT NULL,
  `height` decimal(8,2) NOT NULL,
  `service_type` enum('standard','express','overnight','international','maritime') NOT NULL DEFAULT 'standard',
  `price` decimal(10,2) NOT NULL,
  `currency` char(3) NOT NULL DEFAULT 'EUR',
  `valid_until` timestamp NOT NULL,
  `customer_name` varchar(150) DEFAULT NULL,
  `customer_email` varchar(255) NOT NULL,
  `customer_phone` varchar(20) DEFAULT NULL,
  `customer_company` varchar(150) DEFAULT NULL,
  `declared_value` decimal(10,2) DEFAULT NULL,
  `insurance_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `signature_required` tinyint(1) NOT NULL DEFAULT 0,
  `saturday_delivery` tinyint(1) NOT NULL DEFAULT 0,
  `additional_notes` text DEFAULT NULL,
  `price_breakdown` json DEFAULT NULL COMMENT 'Détail du calcul du prix',
  `is_converted` tinyint(1) NOT NULL DEFAULT 0 COMMENT 'Converti en commande',
  `converted_shipment_id` int(11) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_quotes_number` (`quote_number`),
  KEY `fk_quotes_user` (`user_id`),
  KEY `fk_quotes_converted_shipment` (`converted_shipment_id`),
  KEY `idx_quotes_email` (`customer_email`),
  KEY `idx_quotes_valid_until` (`valid_until`),
  KEY `idx_quotes_converted` (`is_converted`),
  CONSTRAINT `fk_quotes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_quotes_converted_shipment` FOREIGN KEY (`converted_shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des tarifs de base
CREATE TABLE `base_rates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `origin_country_id` int(11) NOT NULL,
  `destination_country_id` int(11) NOT NULL,
  `service_type` enum('standard','express','overnight','international','maritime') NOT NULL,
  `weight_min` decimal(8,3) NOT NULL DEFAULT 0.000,
  `weight_max` decimal(8,3) NOT NULL DEFAULT 999.999,
  `base_price` decimal(10,2) NOT NULL,
  `price_per_kg` decimal(10,2) NOT NULL DEFAULT 0.00,
  `price_per_cm3` decimal(10,6) NOT NULL DEFAULT 0.000000,
  `currency` char(3) NOT NULL DEFAULT 'EUR',
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `effective_from` date NOT NULL,
  `effective_until` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_rates_origin_country` (`origin_country_id`),
  KEY `fk_rates_destination_country` (`destination_country_id`),
  KEY `idx_rates_service_type` (`service_type`),
  KEY `idx_rates_weight_range` (`weight_min`,`weight_max`),
  KEY `idx_rates_active` (`active`),
  KEY `idx_rates_effective` (`effective_from`,`effective_until`),
  CONSTRAINT `fk_rates_origin_country` FOREIGN KEY (`origin_country_id`) REFERENCES `countries` (`id`),
  CONSTRAINT `fk_rates_destination_country` FOREIGN KEY (`destination_country_id`) REFERENCES `countries` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLES CONTENU
-- =====================================================

-- Table des catégories de blog
CREATE TABLE `blog_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_slug` (`slug`),
  KEY `fk_categories_parent` (`parent_id`),
  KEY `idx_categories_active` (`active`),
  KEY `idx_categories_sort` (`sort_order`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `blog_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des articles de blog
CREATE TABLE `blog_posts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `excerpt` text DEFAULT NULL,
  `content` longtext NOT NULL,
  `featured_image` varchar(255) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `author_id` int(11) NOT NULL,
  `status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
  `published_at` timestamp NULL DEFAULT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `tags` json DEFAULT NULL,
  `view_count` int(11) NOT NULL DEFAULT 0,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_posts_slug` (`slug`),
  KEY `fk_posts_category` (`category_id`),
  KEY `fk_posts_author` (`author_id`),
  KEY `idx_posts_status` (`status`),
  KEY `idx_posts_published` (`published_at`),
  KEY `idx_posts_featured` (`featured`),
  FULLTEXT KEY `ft_posts_search` (`title`,`excerpt`,`content`),
  CONSTRAINT `fk_posts_category` FOREIGN KEY (`category_id`) REFERENCES `blog_categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_posts_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des témoignages
CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `client_name` varchar(150) NOT NULL,
  `company` varchar(150) DEFAULT NULL,
  `position` varchar(100) DEFAULT NULL,
  `content` text NOT NULL,
  `rating` tinyint(1) NOT NULL DEFAULT 5 COMMENT 'Note sur 5',
  `client_photo` varchar(255) DEFAULT NULL,
  `shipment_id` int(11) DEFAULT NULL COMMENT 'Envoi associé',
  `approved` tinyint(1) NOT NULL DEFAULT 0,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `display_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_testimonials_shipment` (`shipment_id`),
  KEY `idx_testimonials_approved` (`approved`),
  KEY `idx_testimonials_featured` (`featured`),
  KEY `idx_testimonials_rating` (`rating`),
  KEY `idx_testimonials_order` (`display_order`),
  CONSTRAINT `fk_testimonials_shipment` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLES SYSTÈME
-- =====================================================

-- Table des logs d'activité
CREATE TABLE `activity_logs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `model` varchar(100) DEFAULT NULL,
  `model_id` int(11) DEFAULT NULL,
  `ip_address` varchar(45) NOT NULL,
  `user_agent` text DEFAULT NULL,
  `data` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_logs_user` (`user_id`),
  KEY `idx_logs_action` (`action`),
  KEY `idx_logs_model` (`model`,`model_id`),
  KEY `idx_logs_created` (`created_at`),
  CONSTRAINT `fk_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des notifications
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `type` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `data` json DEFAULT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_notifications_user` (`user_id`),
  KEY `idx_notifications_type` (`type`),
  KEY `idx_notifications_read` (`read_at`),
  KEY `idx_notifications_created` (`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table de cache pour les APIs externes
CREATE TABLE `api_cache` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cache_key` varchar(255) NOT NULL,
  `data` longtext NOT NULL,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cache_key` (`cache_key`),
  KEY `idx_cache_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger pour générer automatiquement le numéro de tracking
DELIMITER $$
CREATE TRIGGER `tr_shipments_tracking_number` 
BEFORE INSERT ON `shipments` 
FOR EACH ROW 
BEGIN
    IF NEW.tracking_number = '' OR NEW.tracking_number IS NULL THEN
        SET NEW.tracking_number = CONCAT('COL', UNIX_TIMESTAMP(), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    END IF;
END$$

-- Trigger pour générer automatiquement le numéro de devis
CREATE TRIGGER `tr_quotes_quote_number` 
BEFORE INSERT ON `quotes` 
FOR EACH ROW 
BEGIN
    IF NEW.quote_number = '' OR NEW.quote_number IS NULL THEN
        SET NEW.quote_number = CONCAT('QUO', DATE_FORMAT(NOW(), '%Y%m%d'), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    END IF;
END$$

-- Trigger pour calculer le coût total des envois
CREATE TRIGGER `tr_shipments_total_cost` 
BEFORE INSERT ON `shipments` 
FOR EACH ROW 
BEGIN
    SET NEW.total_cost = NEW.shipping_cost + NEW.insurance_cost;
END$$

CREATE TRIGGER `tr_shipments_total_cost_update` 
BEFORE UPDATE ON `shipments` 
FOR EACH ROW 
BEGIN
    SET NEW.total_cost = NEW.shipping_cost + NEW.insurance_cost;
END$$

-- Trigger pour nettoyer automatiquement le cache expiré
CREATE TRIGGER `tr_api_cache_cleanup` 
AFTER INSERT ON `api_cache` 
FOR EACH ROW 
BEGIN
    DELETE FROM `api_cache` WHERE `expires_at` < NOW();
END$$

DELIMITER ;

-- =====================================================
-- INDEX COMPOSITES POUR OPTIMISATION
-- =====================================================

-- Index pour recherche rapide des envois par utilisateur et statut
CREATE INDEX `idx_shipments_user_status` ON `shipments` (`user_id`, `status`, `created_at`);

-- Index pour recherche des devis par email et validité
CREATE INDEX `idx_quotes_email_valid` ON `quotes` (`customer_email`, `valid_until`, `is_converted`);

-- Index pour recherche des événements de tracking par date
CREATE INDEX `idx_tracking_events_shipment_date` ON `tracking_events` (`shipment_id`, `event_date` DESC);

-- Index pour recherche des articles de blog publiés
CREATE INDEX `idx_blog_posts_published` ON `blog_posts` (`status`, `published_at` DESC, `featured`);

-- Index pour recherche des tarifs actifs
CREATE INDEX `idx_base_rates_lookup` ON `base_rates` (`origin_country_id`, `destination_country_id`, `service_type`, `active`, `effective_from`, `effective_until`);

-- =====================================================
-- VUES POUR SIMPLIFIER LES REQUÊTES
-- =====================================================

-- Vue pour les envois avec informations pays
CREATE VIEW `v_shipments_full` AS
SELECT 
    s.*,
    oc.name as origin_country_name,
    oc.code as origin_country_code,
    dc.name as destination_country_name,
    dc.code as destination_country_code,
    u.email as user_email,
    u.first_name as user_first_name,
    u.last_name as user_last_name
FROM `shipments` s
LEFT JOIN `countries` oc ON s.origin_country_id = oc.id
LEFT JOIN `countries` dc ON s.destination_country_id = dc.id
LEFT JOIN `users` u ON s.user_id = u.id;

-- Vue pour les statistiques des envois par statut
CREATE VIEW `v_shipment_stats` AS
SELECT 
    status,
    COUNT(*) as count,
    AVG(total_cost) as avg_cost,
    SUM(total_cost) as total_revenue,
    MIN(created_at) as first_shipment,
    MAX(created_at) as last_shipment
FROM `shipments`
GROUP BY status;

-- Vue pour les articles de blog publiés avec catégorie
CREATE VIEW `v_blog_posts_published` AS
SELECT 
    p.*,
    c.name as category_name,
    c.slug as category_slug,
    CONCAT(u.first_name, ' ', u.last_name) as author_name
FROM `blog_posts` p
LEFT JOIN `blog_categories` c ON p.category_id = c.id
LEFT JOIN `users` u ON p.author_id = u.id
WHERE p.status = 'published'
ORDER BY p.published_at DESC;

COMMIT;

-- =====================================================
-- COMMENTAIRES ET DOCUMENTATION
-- =====================================================

/*
NOTES D'IMPLÉMENTATION :

1. SÉCURITÉ :
   - Tous les mots de passe sont hashés (password_hash)
   - Tokens de vérification email et reset password
   - Sessions avec expiration automatique
   - Logs d'activité pour audit

2. PERFORMANCE :
   - Index optimisés pour les requêtes fréquentes
   - Vues pré-calculées pour les données complexes
   - Cache API pour réduire les appels externes
   - Partitioning possible sur les tables de logs

3. ÉVOLUTIVITÉ :
   - Structure modulaire permettant l'ajout de fonctionnalités
   - Support multi-devises et multi-langues
   - API-ready avec structure JSON pour métadonnées
   - Soft delete possible via champs 'active'

4. INTÉGRITÉ :
   - Contraintes de clés étrangères
   - Triggers pour cohérence des données
   - Validation au niveau base de données
   - Nettoyage automatique des données expirées

5. MONITORING :
   - Logs d'activité détaillés
   - Métriques via vues statistiques
   - Notifications système
   - Cache avec TTL automatique
*/