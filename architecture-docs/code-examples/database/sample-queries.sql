-- ============================================
-- Requêtes SQL d'Exemple - Colisselect
-- Cas d'usage courants pour l'application
-- ============================================

-- ============================================
-- REQUÊTES DE LECTURE (SELECT)
-- ============================================

-- 1. Rechercher un envoi par tracking number
SELECT 
    s.*,
    c.name as customerName,
    c.email as customerEmail
FROM shipments s
LEFT JOIN customers c ON s.customerId = c.id
WHERE s.trackingNumber = 'CSEL-20251015-ABC12'
LIMIT 1;

-- 2. Obtenir l'historique complet d'un envoi
SELECT 
    s.trackingNumber,
    s.status as currentStatus,
    th.status as historyStatus,
    th.location,
    th.notes,
    th.createdAt
FROM shipments s
JOIN tracking_history th ON s.id = th.shipmentId
WHERE s.trackingNumber = 'CSEL-20251015-ABC12'
ORDER BY th.createdAt DESC;

-- 3. Lister tous les envois en transit
SELECT 
    trackingNumber,
    origin,
    destination,
    weight,
    estimatedDelivery,
    DATEDIFF(estimatedDelivery, CURDATE()) as daysRemaining
FROM shipments
WHERE status = 'in_transit'
ORDER BY estimatedDelivery ASC;

-- 4. Calculer le tarif pour un devis (avec jointures)
SELECT 
    s.name as serviceName,
    s.baseRate,
    d.zone,
    d.rateMultiplier,
    (s.baseRate * d.rateMultiplier * 50) as totalPrice -- 50kg exemple
FROM services s
CROSS JOIN destinations d
WHERE s.type = 'aerien' 
  AND d.country = 'Sénégal'
  AND s.isActive = TRUE
  AND d.isActive = TRUE;

-- 5. Obtenir les derniers devis d'un client
SELECT 
    q.id,
    q.origin,
    q.destination,
    q.weight,
    q.serviceType,
    q.estimatedPrice,
    q.createdAt,
    q.isConverted,
    CASE 
        WHEN q.isConverted THEN 'Converti'
        WHEN q.expiresAt < NOW() THEN 'Expiré'
        ELSE 'Valide'
    END as status
FROM quotes q
WHERE q.customerId = 123
ORDER BY q.createdAt DESC
LIMIT 10;

-- 6. Statistiques globales du mois
SELECT 
    COUNT(*) as totalShipments,
    COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered,
    COUNT(CASE WHEN status = 'in_transit' THEN 1 END) as inTransit,
    AVG(weight) as avgWeight,
    SUM(weight) as totalWeight
FROM shipments
WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH);

-- 7. Top 5 destinations les plus populaires
SELECT 
    destination,
    COUNT(*) as shipmentCount,
    AVG(weight) as avgWeight,
    SUM(weight) as totalWeight
FROM shipments
WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
GROUP BY destination
ORDER BY shipmentCount DESC
LIMIT 5;

-- 8. Témoignages approuvés avec info client
SELECT 
    t.customerName,
    t.content,
    t.rating,
    t.createdAt,
    s.trackingNumber,
    s.destination
FROM testimonials t
LEFT JOIN shipments s ON t.shipmentId = s.id
WHERE t.isApproved = TRUE
ORDER BY t.createdAt DESC
LIMIT 5;

-- 9. Articles de blog publiés (pour page d'accueil)
SELECT 
    id,
    title,
    slug,
    excerpt,
    author,
    publishedAt,
    viewCount
FROM blog_posts
WHERE isPublished = TRUE
ORDER BY publishedAt DESC
LIMIT 6;

-- 10. Recherche full-text dans le blog
SELECT 
    id,
    title,
    excerpt,
    MATCH(title, excerpt, content) AGAINST('expédition internationale' IN NATURAL LANGUAGE MODE) as relevance
FROM blog_posts
WHERE MATCH(title, excerpt, content) AGAINST('expédition internationale' IN NATURAL LANGUAGE MODE)
  AND isPublished = TRUE
ORDER BY relevance DESC;

-- ============================================
-- REQUÊTES D'INSERTION (INSERT)
-- ============================================

-- 11. Créer un nouveau client
INSERT INTO customers (name, email, phone, address)
VALUES (
    'Jean Dupont',
    'jean.dupont@example.com',
    '+33 6 12 34 56 78',
    '123 Rue de la Paix, 75001 Paris, France'
);

-- 12. Créer un nouvel envoi
INSERT INTO shipments (
    trackingNumber, 
    origin, 
    destination, 
    weight, 
    serviceType, 
    estimatedDelivery,
    customerId
)
VALUES (
    CONCAT('CSEL-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', UPPER(SUBSTRING(MD5(RAND()), 1, 5))),
    'France',
    'Sénégal',
    25.5,
    'aerien',
    DATE_ADD(CURDATE(), INTERVAL 7 DAY),
    1
);

-- 13. Sauvegarder un devis
INSERT INTO quotes (
    weight,
    origin,
    destination,
    serviceType,
    estimatedPrice,
    expiresAt,
    customerId
)
VALUES (
    50.0,
    'France',
    'Côte d\'Ivoire',
    'maritime',
    162.50,
    DATE_ADD(NOW(), INTERVAL 7 DAY),
    1
);

-- ============================================
-- REQUÊTES DE MISE À JOUR (UPDATE)
-- ============================================

-- 14. Mettre à jour le statut d'un envoi
UPDATE shipments 
SET 
    status = 'in_transit',
    updatedAt = NOW()
WHERE trackingNumber = 'CSEL-20251015-ABC12';

-- 15. Marquer un envoi comme livré
UPDATE shipments 
SET 
    status = 'delivered',
    actualDelivery = NOW(),
    updatedAt = NOW()
WHERE id = 123;

-- 16. Approuver un témoignage
UPDATE testimonials 
SET isApproved = TRUE
WHERE id = 45;

-- 17. Incrémenter le compteur de vues d'un article
UPDATE blog_posts 
SET viewCount = viewCount + 1
WHERE slug = 'guide-tarifs-expedition-internationale';

-- ============================================
-- REQUÊTES ANALYTIQUES
-- ============================================

-- 18. Taux de conversion devis -> envoi
SELECT 
    COUNT(*) as totalQuotes,
    SUM(CASE WHEN isConverted THEN 1 ELSE 0 END) as convertedQuotes,
    ROUND(SUM(CASE WHEN isConverted THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as conversionRate
FROM quotes
WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH);

-- 19. Revenu potentiel par service
SELECT 
    serviceType,
    COUNT(*) as shipmentCount,
    SUM(q.estimatedPrice) as totalRevenue,
    AVG(q.estimatedPrice) as avgRevenue
FROM shipments s
JOIN quotes q ON s.id = q.shipmentId
WHERE s.createdAt >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY serviceType
ORDER BY totalRevenue DESC;

-- 20. Performance de livraison (respect des délais)
SELECT 
    CASE 
        WHEN actualDelivery <= estimatedDelivery THEN 'À temps'
        WHEN actualDelivery <= DATE_ADD(estimatedDelivery, INTERVAL 2 DAY) THEN 'Léger retard'
        ELSE 'Retard important'
    END as deliveryPerformance,
    COUNT(*) as count,
    ROUND(COUNT(*) / (SELECT COUNT(*) FROM shipments WHERE status = 'delivered') * 100, 2) as percentage
FROM shipments
WHERE status = 'delivered'
  AND actualDelivery IS NOT NULL
GROUP BY deliveryPerformance;

-- 21. Clients les plus actifs
SELECT 
    c.id,
    c.name,
    c.email,
    COUNT(s.id) as totalShipments,
    SUM(s.weight) as totalWeight,
    MAX(s.createdAt) as lastShipment
FROM customers c
JOIN shipments s ON c.id = s.customerId
GROUP BY c.id, c.name, c.email
ORDER BY totalShipments DESC
LIMIT 10;

-- ============================================
-- REQUÊTES DE MAINTENANCE
-- ============================================

-- 22. Supprimer les devis expirés non convertis (plus de 30 jours)
DELETE FROM quotes
WHERE isConverted = FALSE
  AND expiresAt < DATE_SUB(CURDATE(), INTERVAL 30 DAY);

-- 23. Archiver les anciens envois (créer une table d'archives)
CREATE TABLE IF NOT EXISTS shipments_archive LIKE shipments;

INSERT INTO shipments_archive
SELECT * FROM shipments
WHERE status = 'delivered'
  AND actualDelivery < DATE_SUB(CURDATE(), INTERVAL 1 YEAR);

-- 24. Nettoyer l'historique de tracking ancien
DELETE FROM tracking_history
WHERE createdAt < DATE_SUB(CURDATE(), INTERVAL 2 YEAR);

-- ============================================
-- REQUÊTES AVANCÉES
-- ============================================

-- 25. Rapport complet d'un client
SELECT 
    c.name as customerName,
    c.email,
    COUNT(DISTINCT s.id) as totalShipments,
    COUNT(DISTINCT q.id) as totalQuotes,
    SUM(s.weight) as totalWeightShipped,
    MAX(s.createdAt) as lastActivity,
    AVG(CASE WHEN t.rating IS NOT NULL THEN t.rating END) as avgRating
FROM customers c
LEFT JOIN shipments s ON c.id = s.customerId
LEFT JOIN quotes q ON c.id = q.customerId
LEFT JOIN testimonials t ON c.id = t.customerId
WHERE c.id = 123
GROUP BY c.id, c.name, c.email;

-- 26. Prévision de charge (envois à livrer dans les 7 prochains jours)
SELECT 
    DATE(estimatedDelivery) as deliveryDate,
    COUNT(*) as shipmentsCount,
    SUM(weight) as totalWeight
FROM shipments
WHERE status IN ('pending', 'in_transit')
  AND estimatedDelivery BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
GROUP BY DATE(estimatedDelivery)
ORDER BY deliveryDate;

-- 27. Utiliser la procédure stockée pour convertir un devis
CALL sp_convert_quote_to_shipment(456, @newTracking);
SELECT @newTracking as trackingNumber;
