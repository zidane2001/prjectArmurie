-- =====================================================
-- Données d'Exemple pour Colisselect
-- Version: 1.0
-- Description: Jeu de données de test et démonstration
-- =====================================================

USE `colisselect`;

-- Désactiver les vérifications de clés étrangères temporairement
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- DONNÉES DE CONFIGURATION
-- =====================================================

-- Insertion des pays principaux
INSERT INTO `countries` (`name`, `code`, `continent`, `active`, `base_rate_multiplier`) VALUES
('France', 'FR', 'Europe', 1, 1.00),
('Allemagne', 'DE', 'Europe', 1, 1.05),
('Royaume-Uni', 'GB', 'Europe', 1, 1.15),
('Espagne', 'ES', 'Europe', 1, 0.95),
('Italie', 'IT', 'Europe', 1, 1.00),
('Belgique', 'BE', 'Europe', 1, 1.02),
('Pays-Bas', 'NL', 'Europe', 1, 1.08),
('Suisse', 'CH', 'Europe', 1, 1.25),
('États-Unis', 'US', 'Amérique du Nord', 1, 2.50),
('Canada', 'CA', 'Amérique du Nord', 1, 2.20),
('Chine', 'CN', 'Asie', 1, 3.00),
('Japon', 'JP', 'Asie', 1, 3.50),
('Australie', 'AU', 'Océanie', 1, 4.00),
('Brésil', 'BR', 'Amérique du Sud', 1, 2.80),
('Inde', 'IN', 'Asie', 1, 2.60);

-- Insertion des villes principales
INSERT INTO `cities` (`name`, `postal_code`, `country_id`, `latitude`, `longitude`, `active`) VALUES
-- France
('Paris', '75000', 1, 48.8566, 2.3522, 1),
('Lyon', '69000', 1, 45.7640, 4.8357, 1),
('Marseille', '13000', 1, 43.2965, 5.3698, 1),
('Toulouse', '31000', 1, 43.6047, 1.4442, 1),
-- Allemagne
('Berlin', '10115', 2, 52.5200, 13.4050, 1),
('Munich', '80331', 2, 48.1351, 11.5820, 1),
('Hambourg', '20095', 2, 53.5511, 9.9937, 1),
-- Royaume-Uni
('Londres', 'SW1A', 3, 51.5074, -0.1278, 1),
('Manchester', 'M1', 3, 53.4808, -2.2426, 1),
('Birmingham', 'B1', 3, 52.4862, -1.8904, 1),
-- Espagne
('Madrid', '28001', 4, 40.4168, -3.7038, 1),
('Barcelone', '08001', 4, 41.3851, 2.1734, 1),
('Séville', '41001', 4, 37.3891, -5.9845, 1);

-- Paramètres système
INSERT INTO `settings` (`key`, `value`, `type`, `description`) VALUES
('site_name', 'Colisselect', 'string', 'Nom du site web'),
('site_email', 'contact@colisselect.com', 'string', 'Email de contact principal'),
('site_phone', '+33 1 23 45 67 89', 'string', 'Téléphone de contact'),
('default_currency', 'EUR', 'string', 'Devise par défaut'),
('max_package_weight', '1000', 'integer', 'Poids maximum autorisé en kg'),
('max_package_dimension', '300', 'integer', 'Dimension maximum autorisée en cm'),
('quote_validity_days', '7', 'integer', 'Durée de validité des devis en jours'),
('tracking_update_interval', '15', 'integer', 'Intervalle de mise à jour tracking en minutes'),
('email_notifications', 'true', 'boolean', 'Notifications email activées'),
('sms_notifications', 'false', 'boolean', 'Notifications SMS activées'),
('maintenance_mode', 'false', 'boolean', 'Mode maintenance'),
('api_rate_limit', '1000', 'integer', 'Limite de requêtes API par heure');

-- =====================================================
-- UTILISATEURS DE DÉMONSTRATION
-- =====================================================

INSERT INTO `users` (`email`, `password_hash`, `first_name`, `last_name`, `phone`, `company`, `role`, `is_active`, `email_verified`) VALUES
-- Administrateurs
('admin@colisselect.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'Système', '+33 1 23 45 67 89', 'Colisselect', 'admin', 1, 1),
('manager@colisselect.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Marie', 'Dubois', '+33 1 23 45 67 90', 'Colisselect', 'admin', 1, 1),

-- Opérateurs
('operator1@colisselect.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Pierre', 'Martin', '+33 1 23 45 67 91', 'Colisselect', 'operator', 1, 1),
('operator2@colisselect.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sophie', 'Leroy', '+33 1 23 45 67 92', 'Colisselect', 'operator', 1, 1),

-- Clients
('jean.dupont@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jean', 'Dupont', '+33 6 12 34 56 78', 'Entreprise Dupont SARL', 'customer', 1, 1),
('marie.bernard@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Marie', 'Bernard', '+33 6 98 76 54 32', NULL, 'customer', 1, 1),
('paul.michel@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Paul', 'Michel', '+33 6 11 22 33 44', 'Michel & Associés', 'customer', 1, 1),
('claire.rousseau@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Claire', 'Rousseau', '+33 6 55 66 77 88', 'Boutique Claire', 'customer', 1, 1);

-- =====================================================
-- TARIFS DE BASE
-- =====================================================

-- Tarifs Europe (France vers autres pays européens)
INSERT INTO `base_rates` (`origin_country_id`, `destination_country_id`, `service_type`, `weight_min`, `weight_max`, `base_price`, `price_per_kg`, `price_per_cm3`, `effective_from`) VALUES
-- France vers Allemagne
(1, 2, 'standard', 0.000, 30.000, 15.00, 2.50, 0.001000, '2024-01-01'),
(1, 2, 'express', 0.000, 30.000, 25.00, 4.00, 0.001500, '2024-01-01'),
(1, 2, 'overnight', 0.000, 10.000, 45.00, 8.00, 0.002000, '2024-01-01'),

-- France vers Royaume-Uni
(1, 3, 'standard', 0.000, 30.000, 18.00, 3.00, 0.001200, '2024-01-01'),
(1, 3, 'express', 0.000, 30.000, 30.00, 5.00, 0.001800, '2024-01-01'),
(1, 3, 'overnight', 0.000, 10.000, 55.00, 10.00, 0.002500, '2024-01-01'),

-- France vers Espagne
(1, 4, 'standard', 0.000, 30.000, 16.00, 2.80, 0.001100, '2024-01-01'),
(1, 4, 'express', 0.000, 30.000, 28.00, 4.50, 0.001600, '2024-01-01'),

-- France vers États-Unis
(1, 9, 'international', 0.000, 30.000, 45.00, 8.00, 0.003000, '2024-01-01'),
(1, 9, 'express', 0.000, 30.000, 85.00, 15.00, 0.005000, '2024-01-01'),

-- Tarifs maritime (économique pour gros volumes)
(1, 9, 'maritime', 10.000, 1000.000, 25.00, 3.00, 0.000500, '2024-01-01'),
(1, 11, 'maritime', 10.000, 1000.000, 35.00, 4.00, 0.000600, '2024-01-01');

-- =====================================================
-- ENVOIS D'EXEMPLE
-- =====================================================

INSERT INTO `shipments` (
    `tracking_number`, `status`, `service_type`, 
    `origin_address`, `destination_address`, 
    `origin_country_id`, `destination_country_id`, `origin_city_id`, `destination_city_id`,
    `weight`, `length`, `width`, `height`, `declared_value`,
    `shipping_cost`, `insurance_cost`, `currency`,
    `user_id`, `sender_name`, `sender_email`, `sender_phone`,
    `recipient_name`, `recipient_email`, `recipient_phone`,
    `pickup_date`, `estimated_delivery`, `signature_required`, `insurance_enabled`
) VALUES
-- Envoi livré
('COL1697823456001', 'delivered', 'express', 
 '123 Rue de la Paix, 75001 Paris, France', '45 Oxford Street, London W1D 2DZ, UK',
 1, 3, 1, 8,
 2.500, 30.00, 20.00, 15.00, 150.00,
 32.50, 5.00, 'EUR',
 5, 'Jean Dupont', 'jean.dupont@email.com', '+33 6 12 34 56 78',
 'John Smith', 'john.smith@email.co.uk', '+44 20 7946 0958',
 '2024-10-01 09:00:00', '2024-10-03 17:00:00', 1, 1),

-- Envoi en transit
('COL1697823456002', 'in_transit', 'standard',
 '456 Avenue des Champs, 69000 Lyon, France', 'Hauptstraße 123, 10115 Berlin, Germany',
 1, 2, 2, 5,
 1.200, 25.00, 15.00, 10.00, 80.00,
 18.50, 0.00, 'EUR',
 6, 'Marie Bernard', 'marie.bernard@email.com', '+33 6 98 76 54 32',
 'Hans Mueller', 'hans.mueller@email.de', '+49 30 12345678',
 '2024-10-10 14:30:00', '2024-10-15 12:00:00', 0, 0),

-- Envoi en cours de livraison
('COL1697823456003', 'out_for_delivery', 'express',
 '789 Boulevard Saint-Germain, 31000 Toulouse, France', 'Calle Mayor 100, 28001 Madrid, Spain',
 1, 4, 4, 11,
 3.800, 40.00, 30.00, 25.00, 250.00,
 45.20, 7.50, 'EUR',
 7, 'Paul Michel', 'paul.michel@email.com', '+33 6 11 22 33 44',
 'Carlos Rodriguez', 'carlos.rodriguez@email.es', '+34 91 123 4567',
 '2024-10-12 08:15:00', '2024-10-14 16:00:00', 1, 1),

-- Envoi avec incident
('COL1697823456004', 'exception', 'overnight',
 '321 Rue du Commerce, 13000 Marseille, France', '789 Fifth Avenue, New York, NY 10022, USA',
 1, 9, 3, NULL,
 0.800, 20.00, 15.00, 8.00, 500.00,
 95.00, 15.00, 'EUR',
 8, 'Claire Rousseau', 'claire.rousseau@email.com', '+33 6 55 66 77 88',
 'Michael Johnson', 'michael.johnson@email.com', '+1 212 555 0123',
 '2024-10-13 11:00:00', '2024-10-14 09:00:00', 1, 1);

-- =====================================================
-- ÉVÉNEMENTS DE TRACKING
-- =====================================================

-- Événements pour l'envoi livré (COL1697823456001)
INSERT INTO `tracking_events` (`shipment_id`, `status`, `location`, `description`, `event_date`, `event_type`) VALUES
(1, 'pending', 'Paris, France', 'Commande créée et en attente de collecte', '2024-10-01 08:00:00', 'status_change'),
(1, 'picked_up', 'Paris, France', 'Colis collecté au point de départ', '2024-10-01 09:00:00', 'status_change'),
(1, 'in_transit', 'Calais, France', 'En transit vers le Royaume-Uni', '2024-10-01 18:30:00', 'location_update'),
(1, 'in_transit', 'Dover, UK', 'Arrivé au Royaume-Uni, passage en douane', '2024-10-02 06:15:00', 'location_update'),
(1, 'in_transit', 'London Hub, UK', 'Arrivé au centre de tri de Londres', '2024-10-02 14:20:00', 'location_update'),
(1, 'out_for_delivery', 'London, UK', 'En cours de livraison', '2024-10-03 08:30:00', 'status_change'),
(1, 'delivered', 'London, UK', 'Livré et signé par John Smith', '2024-10-03 16:45:00', 'status_change');

-- Événements pour l'envoi en transit (COL1697823456002)
INSERT INTO `tracking_events` (`shipment_id`, `status`, `location`, `description`, `event_date`, `event_type`) VALUES
(2, 'pending', 'Lyon, France', 'Commande créée', '2024-10-10 13:00:00', 'status_change'),
(2, 'picked_up', 'Lyon, France', 'Colis collecté', '2024-10-10 14:30:00', 'status_change'),
(2, 'in_transit', 'Strasbourg, France', 'En transit vers l\'Allemagne', '2024-10-11 10:15:00', 'location_update'),
(2, 'in_transit', 'Frankfurt, Germany', 'Arrivé en Allemagne', '2024-10-12 08:45:00', 'location_update');

-- Événements pour l'envoi en livraison (COL1697823456003)
INSERT INTO `tracking_events` (`shipment_id`, `status`, `location`, `description`, `event_date`, `event_type`) VALUES
(3, 'pending', 'Toulouse, France', 'Commande créée', '2024-10-12 07:30:00', 'status_change'),
(3, 'picked_up', 'Toulouse, France', 'Colis collecté', '2024-10-12 08:15:00', 'status_change'),
(3, 'in_transit', 'Perpignan, France', 'En transit vers l\'Espagne', '2024-10-12 15:20:00', 'location_update'),
(3, 'in_transit', 'Barcelona, Spain', 'Arrivé en Espagne', '2024-10-13 09:30:00', 'location_update'),
(3, 'in_transit', 'Madrid Hub, Spain', 'Arrivé au centre de tri de Madrid', '2024-10-13 18:45:00', 'location_update'),
(3, 'out_for_delivery', 'Madrid, Spain', 'En cours de livraison', '2024-10-14 08:00:00', 'status_change');

-- Événements pour l'envoi avec incident (COL1697823456004)
INSERT INTO `tracking_events` (`shipment_id`, `status`, `location`, `description`, `event_date`, `event_type`) VALUES
(4, 'pending', 'Marseille, France', 'Commande créée', '2024-10-13 10:30:00', 'status_change'),
(4, 'picked_up', 'Marseille, France', 'Colis collecté', '2024-10-13 11:00:00', 'status_change'),
(4, 'in_transit', 'Charles de Gaulle Airport, France', 'Arrivé à l\'aéroport', '2024-10-13 16:20:00', 'location_update'),
(4, 'exception', 'Charles de Gaulle Airport, France', 'Retard de vol - nouveau départ prévu demain', '2024-10-13 20:15:00', 'exception');

-- =====================================================
-- DEVIS D'EXEMPLE
-- =====================================================

INSERT INTO `quotes` (
    `quote_number`, `origin_country`, `origin_city`, `destination_country`, `destination_city`,
    `weight`, `length`, `width`, `height`, `service_type`, `price`, `currency`,
    `valid_until`, `customer_name`, `customer_email`, `customer_phone`,
    `declared_value`, `insurance_enabled`, `signature_required`,
    `additional_notes`, `is_converted`, `converted_shipment_id`, `user_id`
) VALUES
-- Devis converti en commande
('QUO20241001001', 'France', 'Paris', 'Royaume-Uni', 'Londres',
 2.500, 30.00, 20.00, 15.00, 'express', 32.50, 'EUR',
 '2024-10-08 23:59:59', 'Jean Dupont', 'jean.dupont@email.com', '+33 6 12 34 56 78',
 150.00, 1, 1, 'Livraison urgente pour client important', 1, 1, 5),

-- Devis en cours de validité
('QUO20241010001', 'France', 'Lyon', 'Allemagne', 'Berlin',
 1.200, 25.00, 15.00, 10.00, 'standard', 18.50, 'EUR',
 '2024-10-17 23:59:59', 'Marie Bernard', 'marie.bernard@email.com', '+33 6 98 76 54 32',
 80.00, 0, 0, NULL, 0, NULL, 6),

-- Devis expiré non converti
('QUO20240925001', 'France', 'Nice', 'Italie', 'Rome',
 5.000, 50.00, 40.00, 30.00, 'express', 65.80, 'EUR',
 '2024-10-02 23:59:59', 'Antoine Moreau', 'antoine.moreau@email.com', '+33 6 77 88 99 00',
 300.00, 1, 1, 'Documents confidentiels', 0, NULL, NULL),

-- Devis international
('QUO20241012001', 'France', 'Marseille', 'États-Unis', 'New York',
 0.800, 20.00, 15.00, 8.00, 'overnight', 95.00, 'EUR',
 '2024-10-19 23:59:59', 'Claire Rousseau', 'claire.rousseau@email.com', '+33 6 55 66 77 88',
 500.00, 1, 1, 'Échantillons pour salon professionnel', 0, NULL, 8);

-- =====================================================
-- CONTENU BLOG
-- =====================================================

-- Catégories de blog
INSERT INTO `blog_categories` (`name`, `slug`, `description`, `active`, `sort_order`) VALUES
('Conseils Expédition', 'conseils-expedition', 'Conseils et astuces pour bien expédier vos colis', 1, 1),
('Actualités Logistique', 'actualites-logistique', 'Dernières nouvelles du secteur logistique', 1, 2),
('Guides Pratiques', 'guides-pratiques', 'Guides détaillés pour l\'expédition internationale', 1, 3),
('Réglementation', 'reglementation', 'Informations sur les réglementations douanières', 1, 4),
('Entreprise', 'entreprise', 'Actualités et informations sur Colisselect', 1, 5);

-- Articles de blog
INSERT INTO `blog_posts` (
    `title`, `slug`, `excerpt`, `content`, `category_id`, `author_id`, 
    `status`, `published_at`, `meta_title`, `meta_description`, `featured`, `view_count`
) VALUES
('Comment bien emballer vos colis fragiles', 'comment-emballer-colis-fragiles',
 'Découvrez nos conseils d\'experts pour protéger vos objets fragiles lors de l\'expédition.',
 '<h2>Introduction</h2><p>L\'emballage des objets fragiles nécessite une attention particulière...</p><h2>Matériaux recommandés</h2><p>Utilisez du papier bulle, des copeaux de polystyrène...</p><h2>Techniques d\'emballage</h2><p>Commencez par envelopper individuellement chaque objet...</p>',
 1, 2, 'published', '2024-09-15 10:00:00',
 'Guide complet : emballer des colis fragiles | Colisselect',
 'Apprenez à emballer correctement vos objets fragiles pour une expédition sécurisée avec nos conseils d\'experts.',
 1, 156),

('Nouvelles réglementations douanières 2024', 'nouvelles-reglementations-douanieres-2024',
 'Les principales modifications des réglementations douanières entrées en vigueur cette année.',
 '<h2>Changements majeurs</h2><p>Depuis janvier 2024, plusieurs modifications importantes...</p><h2>Impact sur les expéditions</h2><p>Ces changements affectent principalement...</p>',
 4, 1, 'published', '2024-10-01 14:30:00',
 'Réglementations douanières 2024 : ce qui change | Colisselect',
 'Découvrez les nouvelles réglementations douanières 2024 et leur impact sur vos expéditions internationales.',
 0, 89),

('Guide d\'expédition vers les États-Unis', 'guide-expedition-etats-unis',
 'Tout ce que vous devez savoir pour expédier vers les États-Unis sans encombre.',
 '<h2>Documents requis</h2><p>Pour expédier vers les États-Unis, vous devez fournir...</p><h2>Restrictions et interdictions</h2><p>Certains produits ne peuvent pas être expédiés...</p>',
 3, 2, 'published', '2024-09-28 09:15:00',
 'Expédier vers les États-Unis : guide complet 2024 | Colisselect',
 'Guide complet pour expédier vos colis vers les États-Unis : documents, restrictions, délais et conseils.',
 1, 234),

('Colisselect obtient la certification ISO 9001', 'colisselect-certification-iso-9001',
 'Nous sommes fiers d\'annoncer l\'obtention de la certification ISO 9001 pour la qualité de nos services.',
 '<h2>Une reconnaissance de notre engagement qualité</h2><p>Cette certification ISO 9001 témoigne de notre engagement...</p><h2>Bénéfices pour nos clients</h2><p>Cette certification nous permet de garantir...</p>',
 5, 1, 'published', '2024-10-05 16:00:00',
 'Colisselect certifié ISO 9001 pour la qualité | Actualités',
 'Colisselect obtient la certification ISO 9001, renforçant son engagement qualité envers ses clients.',
 1, 67);

-- =====================================================
-- TÉMOIGNAGES
-- =====================================================

INSERT INTO `testimonials` (
    `client_name`, `company`, `position`, `content`, `rating`, 
    `shipment_id`, `approved`, `featured`, `display_order`
) VALUES
('Jean Dupont', 'Entreprise Dupont SARL', 'Directeur', 
 'Service excellent ! Mon colis est arrivé en parfait état et dans les délais annoncés. L\'équipe de Colisselect est très professionnelle et réactive.',
 5, 1, 1, 1, 1),

('Marie Leclerc', 'Boutique Mode Paris', 'Propriétaire',
 'J\'expédie régulièrement des vêtements à l\'international avec Colisselect. Leurs tarifs sont compétitifs et le suivi en temps réel est très pratique.',
 5, NULL, 1, 1, 2),

('Pierre Martin', 'TechStart Solutions', 'Responsable Logistique',
 'Nous faisons confiance à Colisselect pour l\'expédition de nos équipements électroniques. Aucun problème en 2 ans de collaboration !',
 5, NULL, 1, 0, 3),

('Sophie Bernard', NULL, 'Particulier',
 'J\'ai utilisé Colisselect pour envoyer un cadeau à ma sœur en Allemagne. Service impeccable, je recommande vivement !',
 4, 2, 1, 0, 4),

('Carlos Rodriguez', 'Import Export Madrid', 'Manager',
 'Reliable service for our business shipments between Spain and France. Good tracking system and competitive prices.',
 4, 3, 1, 0, 5);

-- =====================================================
-- NOTIFICATIONS D'EXEMPLE
-- =====================================================

INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `data`) VALUES
(5, 'shipment_delivered', 'Colis livré', 'Votre colis COL1697823456001 a été livré avec succès.', 
 '{"tracking_number": "COL1697823456001", "delivery_date": "2024-10-03 16:45:00"}'),

(6, 'shipment_in_transit', 'Colis en transit', 'Votre colis COL1697823456002 est actuellement en transit vers Berlin.',
 '{"tracking_number": "COL1697823456002", "current_location": "Frankfurt, Germany"}'),

(7, 'shipment_out_for_delivery', 'Livraison en cours', 'Votre colis COL1697823456003 est en cours de livraison à Madrid.',
 '{"tracking_number": "COL1697823456003", "estimated_delivery": "2024-10-14 16:00:00"}'),

(8, 'shipment_exception', 'Incident sur votre envoi', 'Un incident est survenu sur votre colis COL1697823456004. Notre équipe vous contactera.',
 '{"tracking_number": "COL1697823456004", "exception_reason": "Flight delay"}');

-- =====================================================
-- LOGS D'ACTIVITÉ
-- =====================================================

INSERT INTO `activity_logs` (`user_id`, `action`, `model`, `model_id`, `ip_address`, `user_agent`, `data`) VALUES
(1, 'login', 'User', 1, '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', '{"login_time": "2024-10-15 08:00:00"}'),
(5, 'create_shipment', 'Shipment', 1, '192.168.1.101', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', '{"tracking_number": "COL1697823456001"}'),
(6, 'create_quote', 'Quote', 2, '192.168.1.102', 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15', '{"quote_number": "QUO20241010001"}'),
(2, 'update_shipment_status', 'Shipment', 1, '192.168.1.103', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36', '{"old_status": "in_transit", "new_status": "delivered"}');

-- Réactiver les vérifications de clés étrangères
SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- STATISTIQUES ET VÉRIFICATIONS
-- =====================================================

-- Affichage des statistiques générées
SELECT 'RÉSUMÉ DES DONNÉES INSÉRÉES' as info;

SELECT 
    'Pays' as table_name, 
    COUNT(*) as count 
FROM countries
UNION ALL
SELECT 'Villes', COUNT(*) FROM cities
UNION ALL
SELECT 'Utilisateurs', COUNT(*) FROM users
UNION ALL
SELECT 'Envois', COUNT(*) FROM shipments
UNION ALL
SELECT 'Événements tracking', COUNT(*) FROM tracking_events
UNION ALL
SELECT 'Devis', COUNT(*) FROM quotes
UNION ALL
SELECT 'Articles blog', COUNT(*) FROM blog_posts
UNION ALL
SELECT 'Témoignages', COUNT(*) FROM testimonials
UNION ALL
SELECT 'Notifications', COUNT(*) FROM notifications;

-- Vérification de l'intégrité des données
SELECT 'VÉRIFICATIONS D\'INTÉGRITÉ' as info;

-- Vérifier que tous les envois ont au moins un événement
SELECT 
    s.tracking_number,
    COUNT(te.id) as event_count
FROM shipments s
LEFT JOIN tracking_events te ON s.id = te.shipment_id
GROUP BY s.id, s.tracking_number
HAVING event_count = 0;

-- Vérifier la cohérence des statuts
SELECT 
    s.tracking_number,
    s.status as shipment_status,
    te.status as latest_event_status
FROM shipments s
LEFT JOIN tracking_events te ON s.id = te.shipment_id
WHERE te.event_date = (
    SELECT MAX(event_date) 
    FROM tracking_events 
    WHERE shipment_id = s.id
)
AND s.status != te.status;