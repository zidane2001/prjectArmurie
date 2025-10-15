<?php
/**
 * QuoteController - Gère la génération de devis
 * Couche: Contrôleur / API
 */

require_once 'Database.php';

class QuoteController {
    private Database $db;
    
    // Tarifs de base par type de service (€/kg)
    private const RATES = [
        'maritime' => 2.50,
        'aerien' => 8.00,
        'porte_a_porte' => 12.00
    ];

    // Facteurs multiplicateurs par zone
    private const ZONE_MULTIPLIERS = [
        'europe' => 1.0,
        'afrique' => 1.3,
        'amerique' => 1.5,
        'asie' => 1.8,
        'oceanie' => 2.0
    ];

    public function __construct(Database $db) {
        $this->db = $db;
    }

    /**
     * API Endpoint: Génération d'un devis
     * POST /api/quote.php
     * Body: {weight, origin, destination, serviceType}
     */
    public function generateQuote(array $data): array {
        try {
            // Validation
            $errors = $this->validateQuoteData($data);
            if (!empty($errors)) {
                return [
                    'success' => false,
                    'errors' => $errors
                ];
            }

            // Extraction des données
            $weight = floatval($data['weight']);
            $origin = $data['origin'];
            $destination = $data['destination'];
            $serviceType = $data['serviceType'];

            // Calcul du tarif
            $price = $this->calculateTariff($weight, $destination, $serviceType);
            $estimatedDelivery = $this->calculateDeliveryTime($serviceType);

            // Sauvegarde du devis en DB pour historique
            $quoteId = $this->saveQuote([
                'weight' => $weight,
                'origin' => $origin,
                'destination' => $destination,
                'serviceType' => $serviceType,
                'price' => $price,
                'customerId' => $data['customerId'] ?? null
            ]);

            return [
                'success' => true,
                'data' => [
                    'quoteId' => $quoteId,
                    'price' => round($price, 2),
                    'currency' => 'EUR',
                    'estimatedDelivery' => $estimatedDelivery,
                    'serviceType' => $serviceType,
                    'breakdown' => $this->getPriceBreakdown($weight, $destination, $serviceType)
                ]
            ];

        } catch (Exception $e) {
            error_log("Erreur génération devis: " . $e->getMessage());
            return [
                'success' => false,
                'error' => 'Erreur lors du calcul du devis'
            ];
        }
    }

    /**
     * Calcul du tarif basé sur poids, destination et service
     */
    public function calculateTariff(float $weight, string $destination, string $serviceType): float {
        // Vérifier que le type de service existe
        if (!isset(self::RATES[$serviceType])) {
            throw new InvalidArgumentException("Type de service invalide");
        }

        // Tarif de base
        $baseRate = self::RATES[$serviceType];
        $basePrice = $weight * $baseRate;

        // Appliquer le multiplicateur de zone
        $zone = $this->getZoneFromDestination($destination);
        $zoneMultiplier = self::ZONE_MULTIPLIERS[$zone] ?? 1.0;

        // Calcul final avec majoration pour poids lourds
        $heavyWeightSurcharge = $weight > 100 ? 1.15 : 1.0;
        
        $finalPrice = $basePrice * $zoneMultiplier * $heavyWeightSurcharge;

        return $finalPrice;
    }

    /**
     * Détermine la zone géographique depuis la destination
     */
    private function getZoneFromDestination(string $destination): string {
        // Requête DB pour obtenir la zone
        $sql = "SELECT zone FROM destinations WHERE country = ? LIMIT 1";
        $result = $this->db->query($sql, [$destination]);

        if (!empty($result)) {
            return $result[0]['zone'];
        }

        // Valeur par défaut si non trouvé
        return 'europe';
    }

    /**
     * Calcule le temps de livraison estimé
     */
    private function calculateDeliveryTime(string $serviceType): string {
        $days = match($serviceType) {
            'maritime' => rand(15, 25),
            'aerien' => rand(3, 7),
            'porte_a_porte' => rand(2, 5),
            default => 7
        };

        $deliveryDate = new DateTime();
        $deliveryDate->modify("+{$days} days");
        
        return $deliveryDate->format('Y-m-d');
    }

    /**
     * Détail de la composition du prix
     */
    private function getPriceBreakdown(float $weight, string $destination, string $serviceType): array {
        $baseRate = self::RATES[$serviceType];
        $basePrice = $weight * $baseRate;
        $zone = $this->getZoneFromDestination($destination);
        $zoneMultiplier = self::ZONE_MULTIPLIERS[$zone];
        $zoneSurcharge = $basePrice * ($zoneMultiplier - 1);
        $heavySurcharge = $weight > 100 ? $basePrice * 0.15 : 0;

        return [
            'baseCost' => round($basePrice, 2),
            'zoneSurcharge' => round($zoneSurcharge, 2),
            'heavyWeightSurcharge' => round($heavySurcharge, 2),
            'total' => round($basePrice * $zoneMultiplier + $heavySurcharge, 2)
        ];
    }

    /**
     * Sauvegarde le devis en base de données
     */
    private function saveQuote(array $data): int {
        $sql = "INSERT INTO quotes 
                (weight, origin, destination, serviceType, estimatedPrice, createdAt, customerId) 
                VALUES (?, ?, ?, ?, ?, NOW(), ?)";
        
        $this->db->execute($sql, [
            $data['weight'],
            $data['origin'],
            $data['destination'],
            $data['serviceType'],
            $data['price'],
            $data['customerId']
        ]);

        // Retourner l'ID du devis créé
        return $this->db->lastInsertId();
    }

    /**
     * Validation des données de devis
     */
    private function validateQuoteData(array $data): array {
        $errors = [];

        if (!isset($data['weight']) || $data['weight'] <= 0) {
            $errors[] = 'Poids invalide (doit être > 0)';
        }

        if (empty($data['origin'])) {
            $errors[] = 'Origine requise';
        }

        if (empty($data['destination'])) {
            $errors[] = 'Destination requise';
        }

        if (empty($data['serviceType']) || !isset(self::RATES[$data['serviceType']])) {
            $errors[] = 'Type de service invalide';
        }

        return $errors;
    }

    /**
     * Convertir un devis en envoi
     */
    public function convertQuoteToShipment(int $quoteId): array {
        $sql = "SELECT * FROM quotes WHERE id = ? LIMIT 1";
        $result = $this->db->query($sql, [$quoteId]);

        if (empty($result)) {
            return [
                'success' => false,
                'error' => 'Devis non trouvé'
            ];
        }

        $quote = $result[0];
        
        // Créer un envoi à partir du devis
        $shipmentData = [
            'origin' => $quote['origin'],
            'destination' => $quote['destination'],
            'weight' => $quote['weight'],
            'customerId' => $quote['customerId']
        ];

        // Déléguer à ShipmentController
        return [
            'success' => true,
            'shipmentData' => $shipmentData
        ];
    }
}
