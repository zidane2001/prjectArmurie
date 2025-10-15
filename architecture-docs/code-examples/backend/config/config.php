<?php
/**
 * Configuration Globale - Colisselect
 * Fichier de configuration pour environnements dev/staging/production
 */

// Détection automatique de l'environnement
define('ENVIRONMENT', getenv('APP_ENV') ?: 'production');

// Configuration de base
$config = [];

// ============================================
// CONFIGURATION BASE DE DONNÉES
// ============================================
$config['database'] = [
    'development' => [
        'host' => 'localhost',
        'dbname' => 'colisselect_dev',
        'username' => 'dev_user',
        'password' => 'dev_password',
        'charset' => 'utf8mb4',
        'options' => [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    ],
    'production' => [
        'host' => getenv('DB_HOST') ?: 'localhost',
        'dbname' => getenv('DB_NAME') ?: 'colisselect_db',
        'username' => getenv('DB_USERNAME'),
        'password' => getenv('DB_PASSWORD'),
        'charset' => 'utf8mb4',
        'options' => [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_PERSISTENT => true // Connexions persistantes en prod
        ]
    ]
];

// ============================================
// CONFIGURATION APPLICATION
// ============================================
$config['app'] = [
    'name' => 'Colisselect',
    'version' => '1.0.0',
    'timezone' => 'Europe/Paris',
    'locale' => 'fr_FR',
    'debug' => ENVIRONMENT === 'development',
    'base_url' => getenv('APP_URL') ?: 'https://www.colisselect.com',
    'api_url' => getenv('API_URL') ?: '/api'
];

// ============================================
// SÉCURITÉ
// ============================================
$config['security'] = [
    'session_lifetime' => 3600, // 1 heure
    'csrf_token_name' => 'csrf_token',
    'csrf_token_length' => 32,
    'password_min_length' => 8,
    'max_login_attempts' => 5,
    'login_timeout' => 900, // 15 minutes
    
    // Headers de sécurité
    'headers' => [
        'X-Frame-Options' => 'SAMEORIGIN',
        'X-XSS-Protection' => '1; mode=block',
        'X-Content-Type-Options' => 'nosniff',
        'Referrer-Policy' => 'strict-origin-when-cross-origin',
        'Content-Security-Policy' => "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
    ]
];

// ============================================
// CACHE
// ============================================
$config['cache'] = [
    'enabled' => true,
    'driver' => 'apcu', // 'apcu', 'redis', 'file'
    'ttl' => [
        'services' => 3600,      // 1 heure
        'destinations' => 3600,  // 1 heure
        'blog_posts' => 900,     // 15 minutes
        'tracking' => 0          // Pas de cache
    ],
    
    // Redis (si utilisé)
    'redis' => [
        'host' => getenv('REDIS_HOST') ?: '127.0.0.1',
        'port' => getenv('REDIS_PORT') ?: 6379,
        'password' => getenv('REDIS_PASSWORD'),
        'database' => 0
    ]
];

// ============================================
// EMAIL / SMTP
// ============================================
$config['email'] = [
    'from_address' => 'noreply@colisselect.com',
    'from_name' => 'Colisselect',
    'smtp' => [
        'host' => getenv('SMTP_HOST') ?: 'smtp.example.com',
        'port' => getenv('SMTP_PORT') ?: 587,
        'username' => getenv('SMTP_USERNAME'),
        'password' => getenv('SMTP_PASSWORD'),
        'encryption' => 'tls'
    ],
    
    // Templates
    'templates' => [
        'quote_confirmation' => 'emails/quote_confirmation.html',
        'shipment_created' => 'emails/shipment_created.html',
        'shipment_delivered' => 'emails/shipment_delivered.html'
    ]
];

// ============================================
// API EXTERNES
// ============================================
$config['external_apis'] = [
    'dhl' => [
        'enabled' => true,
        'api_key' => getenv('DHL_API_KEY'),
        'endpoint' => 'https://api.dhl.com/track/shipments',
        'timeout' => 10
    ],
    'fedex' => [
        'enabled' => false,
        'api_key' => getenv('FEDEX_API_KEY'),
        'endpoint' => 'https://api.fedex.com/track',
        'timeout' => 10
    ]
];

// ============================================
// RATE LIMITING
// ============================================
$config['rate_limit'] = [
    'enabled' => true,
    'max_requests' => [
        'tracking' => 30,    // 30 requêtes par minute
        'quote' => 10,       // 10 requêtes par minute
        'api_global' => 100  // 100 requêtes par minute global
    ],
    'window' => 60 // Fenêtre en secondes
];

// ============================================
// LOGGING
// ============================================
$config['logging'] = [
    'enabled' => true,
    'level' => ENVIRONMENT === 'development' ? 'debug' : 'error',
    'path' => __DIR__ . '/../../logs',
    'max_files' => 30, // Rotation après 30 jours
    'channels' => [
        'application' => 'app.log',
        'api' => 'api.log',
        'database' => 'database.log',
        'security' => 'security.log'
    ]
];

// ============================================
// UPLOAD
// ============================================
$config['upload'] = [
    'max_size' => 10 * 1024 * 1024, // 10 MB
    'allowed_types' => ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
    'path' => __DIR__ . '/../../uploads',
    'url_path' => '/uploads'
];

// ============================================
// PAGINATION
// ============================================
$config['pagination'] = [
    'per_page' => 20,
    'max_per_page' => 100
];

// ============================================
// FONCTIONS HELPER
// ============================================

/**
 * Obtenir une valeur de configuration
 */
function config($key, $default = null) {
    global $config;
    
    $keys = explode('.', $key);
    $value = $config;
    
    foreach ($keys as $k) {
        if (!isset($value[$k])) {
            return $default;
        }
        $value = $value[$k];
    }
    
    return $value;
}

/**
 * Obtenir la configuration DB pour l'environnement actuel
 */
function db_config() {
    global $config;
    return $config['database'][ENVIRONMENT];
}

/**
 * Vérifier si on est en mode debug
 */
function is_debug() {
    return config('app.debug', false);
}

// ============================================
// INITIALISATION
// ============================================

// Définir le timezone
date_default_timezone_set($config['app']['timezone']);

// Gestion des erreurs selon l'environnement
if (ENVIRONMENT === 'development') {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED);
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', $config['logging']['path'] . '/php_errors.log');
}

// Headers de sécurité
foreach ($config['security']['headers'] as $header => $value) {
    header("{$header}: {$value}");
}

// Forcer HTTPS en production
if (ENVIRONMENT === 'production' && 
    (!isset($_SERVER['HTTPS']) || $_SERVER['HTTPS'] !== 'on')) {
    header('Location: https://' . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI']);
    exit;
}

return $config;
