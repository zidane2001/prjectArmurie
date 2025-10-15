-- ============================================
-- Schéma de Base de Données - Colisselect
-- SGBD: MySQL 8.0+
-- Charset: UTF8MB4 (support emojis et caractères internationaux)
-- ============================================

-- Créer la base de données
CREATE DATABASE IF NOT EXISTS colisselect_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE colisselect_db;

-- ============================================
-- Table: customers
-- Stocke les informations des clients
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    address TEXT,
    registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    lastLogin DATETIME,
    isActive BOOLEAN DEFAULT TRUE,
    
    INDEX idx_email (email),
    INDEX idx_active (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: shipments
-- Stocke les envois/colis
-- ============================================
CREATE TABLE IF NOT EXISTS shipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trackingNumber VARCHAR(50) NOT NULL UNIQUE,
    status ENUM('pending', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    weight DECIMAL(10, 2) NOT NULL COMMENT 'Poids en kg',
    serviceType ENUM('maritime', 'aerien', 'porte_a_porte'),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estimatedDelivery DATE,
    actualDelivery DATETIME,
    customerId INT,
    
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE SET NULL,
    
    INDEX idx_tracking (trackingNumber),
    INDEX idx_status (status),
    INDEX idx_customer (customerId),
    INDEX idx_dates (createdAt, estimatedDelivery)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: quotes
-- Stocke les devis générés
-- ============================================
CREATE TABLE IF NOT EXISTS quotes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    weight DECIMAL(10, 2) NOT NULL COMMENT 'Poids en kg',
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    serviceType ENUM('maritime', 'aerien', 'porte_a_porte') NOT NULL,
    estimatedPrice DECIMAL(10, 2) NOT NULL COMMENT 'Prix en EUR',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    expiresAt DATETIME COMMENT 'Date d\'expiration du devis',
    customerId INT,
    isConverted BOOLEAN DEFAULT FALSE COMMENT 'Converti en envoi',
    shipmentId INT COMMENT 'ID de l\'envoi créé depuis ce devis',
    
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (shipmentId) REFERENCES shipments(id) ON DELETE SET NULL,
    
    INDEX idx_customer (customerId),
    INDEX idx_converted (isConverted),
    INDEX idx_created (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: services
-- Catalogue des services offerts
-- ============================================
CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type ENUM('maritime', 'aerien', 'porte_a_porte') NOT NULL,
    baseRate DECIMAL(8, 2) NOT NULL COMMENT 'Tarif de base par kg',
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_type (type),
    INDEX idx_active (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: destinations
-- Zones géographiques et multiplicateurs tarifaires
-- ============================================
CREATE TABLE IF NOT EXISTS destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    country VARCHAR(255) NOT NULL,
    countryCode VARCHAR(3) NOT NULL COMMENT 'Code ISO 3166',
    zone ENUM('europe', 'afrique', 'amerique', 'asie', 'oceanie') NOT NULL,
    rateMultiplier DECIMAL(4, 2) DEFAULT 1.00 COMMENT 'Multiplicateur de tarif',
    estimatedDaysMin INT COMMENT 'Délai minimum en jours',
    estimatedDaysMax INT COMMENT 'Délai maximum en jours',
    isActive BOOLEAN DEFAULT TRUE,
    
    UNIQUE KEY unique_country (country),
    INDEX idx_zone (zone),
    INDEX idx_code (countryCode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: blog_posts
-- Articles de blog
-- ============================================
CREATE TABLE IF NOT EXISTS blog_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE COMMENT 'URL-friendly title',
    excerpt TEXT COMMENT 'Résumé court',
    content LONGTEXT NOT NULL,
    author VARCHAR(255),
    publishedAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    isPublished BOOLEAN DEFAULT FALSE,
    viewCount INT DEFAULT 0,
    
    INDEX idx_published (isPublished, publishedAt),
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: testimonials
-- Témoignages clients
-- ============================================
CREATE TABLE IF NOT EXISTS testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customerName VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    rating TINYINT CHECK (rating BETWEEN 1 AND 5),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    isApproved BOOLEAN DEFAULT FALSE COMMENT 'Approuvé par admin',
    customerId INT,
    shipmentId INT COMMENT 'Envoi concerné',
    
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE SET NULL,
    FOREIGN KEY (shipmentId) REFERENCES shipments(id) ON DELETE SET NULL,
    
    INDEX idx_approved (isApproved),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: tracking_history
-- Historique des changements de statut
-- ============================================
CREATE TABLE IF NOT EXISTS tracking_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shipmentId INT NOT NULL,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(255) COMMENT 'Localisation actuelle',
    notes TEXT COMMENT 'Notes additionnelles',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (shipmentId) REFERENCES shipments(id) ON DELETE CASCADE,
    
    INDEX idx_shipment (shipmentId),
    INDEX idx_created (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DONNÉES INITIALES
-- ============================================

-- Insérer les services de base
INSERT INTO services (name, description, type, baseRate) VALUES
('Fret Maritime Standard', 'Transport maritime économique pour envois volumineux', 'maritime', 2.50),
('Fret Aérien Express', 'Transport aérien rapide pour envois urgents', 'aerien', 8.00),
('Service Porte-à-Porte Premium', 'Service complet avec enlèvement et livraison à domicile', 'porte_a_porte', 12.00);

-- Insérer les destinations principales
INSERT INTO destinations (country, countryCode, zone, rateMultiplier, estimatedDaysMin, estimatedDaysMax) VALUES
('France', 'FRA', 'europe', 1.00, 2, 5),
('Allemagne', 'DEU', 'europe', 1.00, 2, 5),
('Espagne', 'ESP', 'europe', 1.05, 3, 6),
('Sénégal', 'SEN', 'afrique', 1.30, 5, 15),
('Côte d\'Ivoire', 'CIV', 'afrique', 1.35, 5, 15),
('États-Unis', 'USA', 'amerique', 1.50, 3, 10),
('Canada', 'CAN', 'amerique', 1.55, 4, 10),
('Chine', 'CHN', 'asie', 1.80, 7, 20),
('Japon', 'JPN', 'asie', 1.75, 5, 15),
('Australie', 'AUS', 'oceanie', 2.00, 10, 25);

-- Insérer quelques articles de blog exemple
INSERT INTO blog_posts (title, slug, excerpt, content, author, publishedAt, isPublished) VALUES
(
    'Guide Complet des Tarifs d\'Expédition Internationale',
    'guide-tarifs-expedition-internationale',
    'Découvrez comment sont calculés les tarifs d\'expédition et comment optimiser vos coûts.',
    'Contenu complet de l\'article sur les tarifs...',
    'Équipe Colisselect',
    NOW(),
    TRUE
),
(
    'Conseils pour Emballer vos Colis Fragiles',
    'conseils-emballer-colis-fragiles',
    'Apprenez les meilleures techniques pour protéger vos objets fragiles pendant le transport.',
    'Contenu complet sur l\'emballage...',
    'Équipe Colisselect',
    NOW(),
    TRUE
);

-- ============================================
-- VUES UTILES
-- ============================================

-- Vue: Statistiques des envois par statut
CREATE OR REPLACE VIEW v_shipment_stats AS
SELECT 
    status,
    COUNT(*) as total,
    AVG(weight) as avg_weight,
    COUNT(DISTINCT customerId) as unique_customers
FROM shipments
GROUP BY status;

-- Vue: Devis récents non convertis
CREATE OR REPLACE VIEW v_pending_quotes AS
SELECT 
    q.*,
    c.name as customerName,
    c.email as customerEmail
FROM quotes q
LEFT JOIN customers c ON q.customerId = c.id
WHERE q.isConverted = FALSE
  AND q.expiresAt > NOW()
ORDER BY q.createdAt DESC;

-- ============================================
-- PROCÉDURES STOCKÉES
-- ============================================

-- Procédure: Créer un envoi depuis un devis
DELIMITER //

CREATE PROCEDURE sp_convert_quote_to_shipment(
    IN p_quoteId INT,
    OUT p_trackingNumber VARCHAR(50)
)
BEGIN
    DECLARE v_weight DECIMAL(10,2);
    DECLARE v_origin VARCHAR(255);
    DECLARE v_destination VARCHAR(255);
    DECLARE v_serviceType VARCHAR(50);
    DECLARE v_customerId INT;
    DECLARE v_shipmentId INT;
    
    -- Récupérer les infos du devis
    SELECT weight, origin, destination, serviceType, customerId
    INTO v_weight, v_origin, v_destination, v_serviceType, v_customerId
    FROM quotes
    WHERE id = p_quoteId AND isConverted = FALSE;
    
    -- Générer tracking number
    SET p_trackingNumber = CONCAT('CSEL-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', UPPER(SUBSTRING(MD5(RAND()), 1, 5)));
    
    -- Créer l'envoi
    INSERT INTO shipments (trackingNumber, origin, destination, weight, serviceType, customerId)
    VALUES (p_trackingNumber, v_origin, v_destination, v_weight, v_serviceType, v_customerId);
    
    SET v_shipmentId = LAST_INSERT_ID();
    
    -- Marquer le devis comme converti
    UPDATE quotes 
    SET isConverted = TRUE, shipmentId = v_shipmentId
    WHERE id = p_quoteId;
    
    -- Ajouter entrée historique
    INSERT INTO tracking_history (shipmentId, status, notes)
    VALUES (v_shipmentId, 'pending', 'Envoi créé depuis devis');
END //

DELIMITER ;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Ajouter automatiquement à l'historique lors d'un changement de statut
DELIMITER //

CREATE TRIGGER trg_shipment_status_change
AFTER UPDATE ON shipments
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO tracking_history (shipmentId, status, notes)
        VALUES (NEW.id, NEW.status, CONCAT('Statut changé de ', OLD.status, ' à ', NEW.status));
    END IF;
END //

DELIMITER ;

-- ============================================
-- INDEXATION ET OPTIMISATION
-- ============================================

-- Index plein texte pour recherche blog
ALTER TABLE blog_posts ADD FULLTEXT INDEX ft_blog_search (title, excerpt, content);

-- Analyse et optimisation
ANALYZE TABLE shipments, quotes, customers;
OPTIMIZE TABLE shipments, quotes, customers;
