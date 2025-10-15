-- =====================================================
-- Scripts de Migration - Colisselect Database
-- Version: 1.0
-- Description: Scripts pour l'évolution du schéma de base de données
-- =====================================================

-- =====================================================
-- MIGRATION V1.0 -> V1.1
-- Date: 2024-11-01
-- Description: Ajout de fonctionnalités avancées
-- =====================================================

-- Nouvelle table pour les zones de livraison
CREATE TABLE IF NOT EXISTS `delivery_zones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `countries` json NOT NULL COMMENT 'Liste des codes pays de la zone',
  `base_multiplier` decimal(5,2) NOT NULL DEFAULT 1.00,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_delivery_zones_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ajout de colonnes pour la géolocalisation avancée
ALTER TABLE `shipments` 
ADD COLUMN `pickup_latitude` decimal(10,8) DEFAULT NULL AFTER `pickup_date`,
ADD COLUMN `pickup_longitude` decimal(11,8) DEFAULT NULL AFTER `pickup_latitude`,
ADD COLUMN `delivery_latitude` decimal(10,8) DEFAULT NULL AFTER `pickup_longitude`,
ADD COLUMN `delivery_longitude` decimal(11,8) DEFAULT NULL AFTER `delivery_latitude`;

-- Ajout d'index pour les nouvelles colonnes
ALTER TABLE `shipments` 
ADD INDEX `idx_shipments_pickup_coords` (`pickup_latitude`, `pickup_longitude`),
ADD INDEX `idx_shipments_delivery_coords` (`delivery_latitude`, `delivery_longitude`);

-- Nouvelle table pour les promotions et remises
CREATE TABLE IF NOT EXISTS `promotions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `type` enum('percentage','fixed_amount','free_shipping') NOT NULL,
  `value` decimal(10,2) NOT NULL,
  `min_order_amount` decimal(10,2) DEFAULT NULL,
  `max_discount_amount` decimal(10,2) DEFAULT NULL,
  `usage_limit` int(11) DEFAULT NULL,
  `usage_count` int(11) NOT NULL DEFAULT 0,
  `user_limit` int(11) DEFAULT 1 COMMENT 'Utilisation max par utilisateur',
  `valid_from` timestamp NOT NULL,
  `valid_until` timestamp NOT NULL,
  `applicable_services` json DEFAULT NULL COMMENT 'Services concernés',
  `applicable_countries` json DEFAULT NULL COMMENT 'Pays concernés',
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_promotions_code` (`code`),
  KEY `idx_promotions_active` (`active`),
  KEY `idx_promotions_validity` (`valid_from`, `valid_until`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table d'utilisation des promotions
CREATE TABLE IF NOT EXISTS `promotion_usage` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `promotion_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `shipment_id` int(11) DEFAULT NULL,
  `quote_id` int(11) DEFAULT NULL,
  `discount_amount` decimal(10,2) NOT NULL,
  `used_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_promotion_usage_promotion` (`promotion_id`),
  KEY `fk_promotion_usage_user` (`user_id`),
  KEY `fk_promotion_usage_shipment` (`shipment_id`),
  KEY `fk_promotion_usage_quote` (`quote_id`),
  CONSTRAINT `fk_promotion_usage_promotion` FOREIGN KEY (`promotion_id`) REFERENCES `promotions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_promotion_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_promotion_usage_shipment` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_promotion_usage_quote` FOREIGN KEY (`quote_id`) REFERENCES `quotes` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- MIGRATION V1.1 -> V1.2
-- Date: 2024-12-01
-- Description: Système de facturation et paiements
-- =====================================================

-- Table des factures
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_number` varchar(50) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `shipment_id` int(11) DEFAULT NULL,
  `status` enum('draft','sent','paid','overdue','cancelled') NOT NULL DEFAULT 'draft',
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `tax_rate` decimal(5,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `currency` char(3) NOT NULL DEFAULT 'EUR',
  `billing_address` json NOT NULL,
  `due_date` date NOT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `payment_reference` varchar(100) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invoices_number` (`invoice_number`),
  KEY `fk_invoices_user` (`user_id`),
  KEY `fk_invoices_shipment` (`shipment_id`),
  KEY `idx_invoices_status` (`status`),
  KEY `idx_invoices_due_date` (`due_date`),
  CONSTRAINT `fk_invoices_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_invoices_shipment` FOREIGN KEY (`shipment_id`) REFERENCES `shipments` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des lignes de facture
CREATE TABLE IF NOT EXISTS `invoice_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_id` int(11) NOT NULL,
  `description` varchar(255) NOT NULL,
  `quantity` decimal(10,3) NOT NULL DEFAULT 1.000,
  `unit_price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_invoice_items_invoice` (`invoice_id`),
  CONSTRAINT `fk_invoice_items_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des paiements
CREATE TABLE IF NOT EXISTS `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_id` int(11) NOT NULL,
  `payment_method` enum('credit_card','paypal','bank_transfer','cash') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` char(3) NOT NULL DEFAULT 'EUR',
  `status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
  `gateway` varchar(50) DEFAULT NULL COMMENT 'Stripe, PayPal, etc.',
  `gateway_transaction_id` varchar(100) DEFAULT NULL,
  `gateway_response` json DEFAULT NULL,
  `processed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_payments_invoice` (`invoice_id`),
  KEY `idx_payments_status` (`status`),
  KEY `idx_payments_gateway_transaction` (`gateway_transaction_id`),
  CONSTRAINT `fk_payments_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ajout de colonnes pour la facturation dans les envois
ALTER TABLE `shipments` 
ADD COLUMN `invoice_id` int(11) DEFAULT NULL AFTER `user_id`,
ADD COLUMN `billing_status` enum('pending','invoiced','paid') NOT NULL DEFAULT 'pending' AFTER `invoice_id`;

ALTER TABLE `shipments` 
ADD CONSTRAINT `fk_shipments_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE SET NULL,
ADD INDEX `idx_shipments_billing_status` (`billing_status`);

-- =====================================================
-- MIGRATION V1.2 -> V1.3
-- Date: 2025-01-01
-- Description: Système de notifications avancé et API webhooks
-- =====================================================

-- Amélioration de la table des notifications
ALTER TABLE `notifications` 
ADD COLUMN `channel` enum('email','sms','push','webhook') NOT NULL DEFAULT 'email' AFTER `type`,
ADD COLUMN `scheduled_at` timestamp NULL DEFAULT NULL AFTER `data`,
ADD COLUMN `sent_at` timestamp NULL DEFAULT NULL AFTER `scheduled_at`,
ADD COLUMN `delivery_status` enum('pending','sent','delivered','failed') NOT NULL DEFAULT 'pending' AFTER `sent_at`,
ADD COLUMN `failure_reason` text DEFAULT NULL AFTER `delivery_status`;

ALTER TABLE `notifications` 
ADD INDEX `idx_notifications_channel` (`channel`),
ADD INDEX `idx_notifications_scheduled` (`scheduled_at`),
ADD INDEX `idx_notifications_delivery_status` (`delivery_status`);

-- Table des templates de notifications
CREATE TABLE IF NOT EXISTS `notification_templates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `type` varchar(50) NOT NULL,
  `channel` enum('email','sms','push','webhook') NOT NULL,
  `subject_template` varchar(255) DEFAULT NULL,
  `body_template` text NOT NULL,
  `variables` json DEFAULT NULL COMMENT 'Variables disponibles',
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_templates` (`name`, `type`, `channel`),
  KEY `idx_notification_templates_type` (`type`),
  KEY `idx_notification_templates_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des webhooks
CREATE TABLE IF NOT EXISTS `webhooks` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `url` varchar(500) NOT NULL,
  `events` json NOT NULL COMMENT 'Liste des événements écoutés',
  `secret` varchar(100) DEFAULT NULL COMMENT 'Secret pour signature HMAC',
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `last_triggered_at` timestamp NULL DEFAULT NULL,
  `failure_count` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_webhooks_user` (`user_id`),
  KEY `idx_webhooks_active` (`active`),
  CONSTRAINT `fk_webhooks_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des logs de webhooks
CREATE TABLE IF NOT EXISTS `webhook_logs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `webhook_id` int(11) NOT NULL,
  `event_type` varchar(50) NOT NULL,
  `payload` json NOT NULL,
  `response_status` int(11) DEFAULT NULL,
  `response_body` text DEFAULT NULL,
  `response_time_ms` int(11) DEFAULT NULL,
  `success` tinyint(1) NOT NULL DEFAULT 0,
  `error_message` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_webhook_logs_webhook` (`webhook_id`),
  KEY `idx_webhook_logs_event_type` (`event_type`),
  KEY `idx_webhook_logs_success` (`success`),
  KEY `idx_webhook_logs_created` (`created_at`),
  CONSTRAINT `fk_webhook_logs_webhook` FOREIGN KEY (`webhook_id`) REFERENCES `webhooks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- MIGRATION V1.3 -> V1.4
-- Date: 2025-02-01
-- Description: Système de rapports et analytics
-- =====================================================

-- Table des rapports personnalisés
CREATE TABLE IF NOT EXISTS `reports` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `type` enum('shipments','revenue','performance','custom') NOT NULL,
  `parameters` json NOT NULL COMMENT 'Paramètres du rapport',
  `schedule` json DEFAULT NULL COMMENT 'Planification automatique',
  `last_generated_at` timestamp NULL DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_reports_user` (`user_id`),
  KEY `idx_reports_type` (`type`),
  KEY `idx_reports_active` (`active`),
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table des métriques système
CREATE TABLE IF NOT EXISTS `system_metrics` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `metric_name` varchar(100) NOT NULL,
  `metric_value` decimal(15,4) NOT NULL,
  `metric_unit` varchar(20) DEFAULT NULL,
  `tags` json DEFAULT NULL COMMENT 'Tags pour filtrage',
  `recorded_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_system_metrics_name` (`metric_name`),
  KEY `idx_system_metrics_recorded` (`recorded_at`),
  KEY `idx_system_metrics_name_recorded` (`metric_name`, `recorded_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ajout de colonnes pour les métriques dans les envois
ALTER TABLE `shipments` 
ADD COLUMN `processing_time_minutes` int(11) DEFAULT NULL COMMENT 'Temps de traitement en minutes' AFTER `actual_delivery`,
ADD COLUMN `delivery_time_hours` int(11) DEFAULT NULL COMMENT 'Temps de livraison en heures' AFTER `processing_time_minutes`;

-- Index pour les métriques de performance
ALTER TABLE `shipments` 
ADD INDEX `idx_shipments_processing_time` (`processing_time_minutes`),
ADD INDEX `idx_shipments_delivery_time` (`delivery_time_hours`);

-- =====================================================
-- TRIGGERS DE MIGRATION
-- =====================================================

-- Trigger pour calculer automatiquement les temps de traitement
DELIMITER $$

CREATE TRIGGER `tr_shipments_calculate_processing_time` 
BEFORE UPDATE ON `shipments` 
FOR EACH ROW 
BEGIN
    -- Calcul du temps de traitement (de la création au pickup)
    IF NEW.pickup_date IS NOT NULL AND OLD.pickup_date IS NULL THEN
        SET NEW.processing_time_minutes = TIMESTAMPDIFF(MINUTE, NEW.created_at, NEW.pickup_date);
    END IF;
    
    -- Calcul du temps de livraison (du pickup à la livraison)
    IF NEW.actual_delivery IS NOT NULL AND OLD.actual_delivery IS NULL AND NEW.pickup_date IS NOT NULL THEN
        SET NEW.delivery_time_hours = TIMESTAMPDIFF(HOUR, NEW.pickup_date, NEW.actual_delivery);
    END IF;
END$$

-- Trigger pour enregistrer les métriques système
CREATE TRIGGER `tr_shipments_metrics` 
AFTER UPDATE ON `shipments` 
FOR EACH ROW 
BEGIN
    -- Enregistrer métrique de livraison
    IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
        INSERT INTO `system_metrics` (`metric_name`, `metric_value`, `metric_unit`, `tags`) 
        VALUES ('shipments_delivered', 1, 'count', JSON_OBJECT('service_type', NEW.service_type, 'country', NEW.destination_country_id));
    END IF;
    
    -- Enregistrer métrique de temps de livraison
    IF NEW.delivery_time_hours IS NOT NULL AND OLD.delivery_time_hours IS NULL THEN
        INSERT INTO `system_metrics` (`metric_name`, `metric_value`, `metric_unit`, `tags`) 
        VALUES ('delivery_time', NEW.delivery_time_hours, 'hours', JSON_OBJECT('service_type', NEW.service_type));
    END IF;
END$$

-- Trigger pour générer automatiquement les numéros de facture
CREATE TRIGGER `tr_invoices_invoice_number` 
BEFORE INSERT ON `invoices` 
FOR EACH ROW 
BEGIN
    IF NEW.invoice_number = '' OR NEW.invoice_number IS NULL THEN
        SET NEW.invoice_number = CONCAT('INV', DATE_FORMAT(NOW(), '%Y%m%d'), LPAD(FLOOR(RAND() * 10000), 4, '0'));
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- VUES AVANCÉES POUR REPORTING
-- =====================================================

-- Vue pour les statistiques de performance par service
CREATE OR REPLACE VIEW `v_service_performance` AS
SELECT 
    service_type,
    COUNT(*) as total_shipments,
    AVG(delivery_time_hours) as avg_delivery_time_hours,
    AVG(processing_time_minutes) as avg_processing_time_minutes,
    SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_count,
    SUM(CASE WHEN status = 'exception' THEN 1 ELSE 0 END) as exception_count,
    (SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) / COUNT(*)) * 100 as delivery_success_rate,
    AVG(total_cost) as avg_revenue_per_shipment,
    SUM(total_cost) as total_revenue
FROM shipments
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY service_type;

-- Vue pour les revenus par mois
CREATE OR REPLACE VIEW `v_monthly_revenue` AS
SELECT 
    DATE_FORMAT(created_at, '%Y-%m') as month,
    COUNT(*) as shipment_count,
    SUM(total_cost) as total_revenue,
    AVG(total_cost) as avg_order_value,
    COUNT(DISTINCT user_id) as unique_customers
FROM shipments
WHERE status IN ('delivered', 'in_transit', 'out_for_delivery')
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY month DESC;

-- Vue pour les top destinations
CREATE OR REPLACE VIEW `v_top_destinations` AS
SELECT 
    dc.name as destination_country,
    COUNT(*) as shipment_count,
    SUM(total_cost) as total_revenue,
    AVG(delivery_time_hours) as avg_delivery_time
FROM shipments s
JOIN countries dc ON s.destination_country_id = dc.id
WHERE s.created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY)
GROUP BY dc.id, dc.name
ORDER BY shipment_count DESC
LIMIT 10;

-- =====================================================
-- PROCÉDURES STOCKÉES POUR MAINTENANCE
-- =====================================================

DELIMITER $$

-- Procédure pour nettoyer les anciennes données
CREATE PROCEDURE `sp_cleanup_old_data`()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE cleanup_date DATE DEFAULT DATE_SUB(NOW(), INTERVAL 2 YEAR);
    
    -- Nettoyer les logs d'activité anciens (> 2 ans)
    DELETE FROM `activity_logs` WHERE `created_at` < cleanup_date;
    
    -- Nettoyer les logs de webhooks anciens (> 1 an)
    DELETE FROM `webhook_logs` WHERE `created_at` < DATE_SUB(NOW(), INTERVAL 1 YEAR);
    
    -- Nettoyer le cache API expiré
    DELETE FROM `api_cache` WHERE `expires_at` < NOW();
    
    -- Nettoyer les sessions expirées
    DELETE FROM `user_sessions` WHERE `expires_at` < NOW();
    
    -- Nettoyer les notifications anciennes lues (> 6 mois)
    DELETE FROM `notifications` 
    WHERE `read_at` IS NOT NULL 
    AND `read_at` < DATE_SUB(NOW(), INTERVAL 6 MONTH);
    
    SELECT 'Nettoyage terminé' as result;
END$$

-- Procédure pour calculer les métriques de performance
CREATE PROCEDURE `sp_calculate_performance_metrics`(IN period_days INT)
BEGIN
    DECLARE start_date DATE DEFAULT DATE_SUB(NOW(), INTERVAL period_days DAY);
    
    -- Métriques générales
    SELECT 
        'Performance Overview' as metric_type,
        COUNT(*) as total_shipments,
        AVG(delivery_time_hours) as avg_delivery_time_hours,
        (SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) / COUNT(*)) * 100 as success_rate,
        SUM(total_cost) as total_revenue
    FROM shipments 
    WHERE created_at >= start_date;
    
    -- Métriques par service
    SELECT 
        'By Service Type' as metric_type,
        service_type,
        COUNT(*) as shipments,
        AVG(delivery_time_hours) as avg_delivery_time,
        SUM(total_cost) as revenue
    FROM shipments 
    WHERE created_at >= start_date
    GROUP BY service_type;
    
    -- Top pays de destination
    SELECT 
        'Top Destinations' as metric_type,
        c.name as country,
        COUNT(*) as shipments,
        SUM(s.total_cost) as revenue
    FROM shipments s
    JOIN countries c ON s.destination_country_id = c.id
    WHERE s.created_at >= start_date
    GROUP BY c.id, c.name
    ORDER BY shipments DESC
    LIMIT 5;
END$$

DELIMITER ;

-- =====================================================
-- DONNÉES POUR LES NOUVELLES TABLES
-- =====================================================

-- Zones de livraison
INSERT INTO `delivery_zones` (`name`, `description`, `countries`, `base_multiplier`) VALUES
('Union Européenne', 'Pays membres de l\'Union Européenne', '["FR", "DE", "ES", "IT", "BE", "NL"]', 1.00),
('Europe Élargie', 'Pays européens non-UE', '["GB", "CH", "NO", "SE"]', 1.15),
('Amérique du Nord', 'États-Unis et Canada', '["US", "CA"]', 2.30),
('Asie-Pacifique', 'Principaux pays d\'Asie', '["CN", "JP", "AU", "IN"]', 3.20);

-- Templates de notifications
INSERT INTO `notification_templates` (`name`, `type`, `channel`, `subject_template`, `body_template`, `variables`) VALUES
('Shipment Created', 'shipment_created', 'email', 
 'Votre envoi {{tracking_number}} a été créé', 
 'Bonjour {{customer_name}},\n\nVotre envoi avec le numéro de suivi {{tracking_number}} a été créé avec succès.\n\nVous pouvez suivre votre colis sur : {{tracking_url}}',
 '["tracking_number", "customer_name", "tracking_url"]'),

('Shipment Delivered', 'shipment_delivered', 'email',
 'Votre colis {{tracking_number}} a été livré',
 'Bonjour {{customer_name}},\n\nNous avons le plaisir de vous confirmer que votre colis {{tracking_number}} a été livré le {{delivery_date}}.\n\nMerci de votre confiance !',
 '["tracking_number", "customer_name", "delivery_date"]'),

('Quote Created', 'quote_created', 'email',
 'Votre devis {{quote_number}} est prêt',
 'Bonjour {{customer_name}},\n\nVotre devis {{quote_number}} d\'un montant de {{price}} {{currency}} est disponible.\n\nValide jusqu\'au {{valid_until}}.',
 '["quote_number", "customer_name", "price", "currency", "valid_until"]');

-- Promotions d'exemple
INSERT INTO `promotions` (`code`, `name`, `type`, `value`, `min_order_amount`, `usage_limit`, `valid_from`, `valid_until`, `applicable_services`) VALUES
('WELCOME10', 'Bienvenue - 10% de réduction', 'percentage', 10.00, 20.00, 1000, '2024-01-01 00:00:00', '2024-12-31 23:59:59', '["standard", "express"]'),
('FREESHIP50', 'Livraison gratuite dès 50€', 'free_shipping', 0.00, 50.00, NULL, '2024-01-01 00:00:00', '2024-12-31 23:59:59', NULL),
('EXPRESS20', '20€ de réduction sur Express', 'fixed_amount', 20.00, 100.00, 500, '2024-10-01 00:00:00', '2024-11-30 23:59:59', '["express", "overnight"]');

-- Métriques système d'exemple
INSERT INTO `system_metrics` (`metric_name`, `metric_value`, `metric_unit`, `tags`, `recorded_at`) VALUES
('daily_shipments', 45, 'count', '{"date": "2024-10-15"}', '2024-10-15 23:59:59'),
('avg_delivery_time', 48.5, 'hours', '{"service": "standard"}', '2024-10-15 23:59:59'),
('revenue_daily', 1250.75, 'EUR', '{"date": "2024-10-15"}', '2024-10-15 23:59:59'),
('customer_satisfaction', 4.7, 'rating', '{"scale": "5"}', '2024-10-15 23:59:59');

-- =====================================================
-- VÉRIFICATION FINALE
-- =====================================================

SELECT 'MIGRATION TERMINÉE AVEC SUCCÈS' as status;

-- Vérifier les nouvelles tables
SELECT 
    TABLE_NAME, 
    TABLE_ROWS,
    CREATE_TIME
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'colisselect' 
AND TABLE_NAME IN ('delivery_zones', 'promotions', 'invoices', 'webhooks', 'reports', 'system_metrics')
ORDER BY CREATE_TIME DESC;