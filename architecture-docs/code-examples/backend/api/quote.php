<?php
/**
 * API Endpoint - Génération de Devis
 * POST /api/quote.php
 * Body: JSON {weight, origin, destination, serviceType}
 */

// Headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Inclure les dépendances
require_once '../Database.php';
require_once '../QuoteController.php';

try {
    // Vérifier la méthode HTTP
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'error' => 'Méthode non autorisée'
        ]);
        exit;
    }

    // Lire le corps de la requête
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'JSON invalide'
        ]);
        exit;
    }

    // Protection CSRF (simplifié - en production, utiliser des tokens)
    // Vérifier le referer
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    
    if (strpos($referer, $host) === false && !empty($referer)) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error' => 'Requête non autorisée'
        ]);
        exit;
    }

    // Rate limiting simple (en production, utiliser Redis)
    $ip = $_SERVER['REMOTE_ADDR'];
    $rateKey = "rate_limit_quote_{$ip}";
    
    // Vérifier APCu si disponible
    if (function_exists('apcu_fetch')) {
        $requests = apcu_fetch($rateKey) ?: 0;
        
        if ($requests > 10) { // Max 10 requêtes par minute
            http_response_code(429);
            echo json_encode([
                'success' => false,
                'error' => 'Trop de requêtes. Veuillez réessayer plus tard.'
            ]);
            exit;
        }
        
        apcu_store($rateKey, $requests + 1, 60);
    }

    // Initialiser le contrôleur
    $db = Database::getInstance();
    $controller = new QuoteController($db);

    // Générer le devis
    $result = $controller->generateQuote($data);

    // Code HTTP selon le résultat
    if ($result['success']) {
        http_response_code(201); // Created
    } else {
        http_response_code(400); // Bad Request
    }

    echo json_encode($result);

} catch (Exception $e) {
    error_log("Erreur API quote.php: " . $e->getMessage());
    
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Erreur interne du serveur'
    ]);
}
