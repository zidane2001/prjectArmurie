<?php
/**
 * API Endpoint - Tracking
 * GET /api/track.php?tracking={number}
 */

// Headers CORS et JSON
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

// Inclure les dépendances
require_once '../Database.php';
require_once '../ShipmentController.php';

try {
    // Vérifier la méthode HTTP
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'error' => 'Méthode non autorisée'
        ]);
        exit;
    }

    // Récupérer le numéro de tracking
    $trackingNumber = $_GET['tracking'] ?? '';

    if (empty($trackingNumber)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Numéro de tracking requis'
        ]);
        exit;
    }

    // Initialiser le contrôleur
    $db = Database::getInstance();
    $controller = new ShipmentController($db);

    // Appeler la méthode de tracking
    $result = $controller->trackShipment($trackingNumber);

    // Définir le code HTTP selon le résultat
    if ($result['success']) {
        http_response_code(200);
    } else {
        http_response_code(404);
    }

    echo json_encode($result);

} catch (Exception $e) {
    error_log("Erreur API track.php: " . $e->getMessage());
    
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Erreur interne du serveur'
    ]);
}
