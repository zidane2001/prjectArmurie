<?php
/**
 * ShipmentController - Gère les requêtes liées aux envois
 * Couche: Contrôleur / API
 */

require_once 'Database.php';
require_once 'Shipment.php';

class ShipmentController {
    private Database $db;

    public function __construct(Database $db) {
        $this->db = $db;
    }

    /**
     * API Endpoint: Suivi d'un envoi par numéro de tracking
     * GET /api/track.php?tracking={number}
     */
    public function trackShipment(string $trackingNumber): array {
        try {
            // Validation et sanitization
            $trackingNumber = $this->sanitizeTrackingNumber($trackingNumber);

            // Requête base de données
            $sql = "SELECT * FROM shipments WHERE trackingNumber = ? LIMIT 1";
            $result = $this->db->query($sql, [$trackingNumber]);

            if (empty($result)) {
                return [
                    'success' => false,
                    'error' => 'Numéro de tracking introuvable'
                ];
            }

            // Créer objet Shipment
            $shipment = new Shipment($result[0]);

            // Optionnel: Synchroniser avec API externe
            $this->syncWithExternalAPI($shipment);

            return [
                'success' => true,
                'data' => $shipment->getTrackingInfo()
            ];

        } catch (Exception $e) {
            error_log("Erreur tracking: " . $e->getMessage());
            return [
                'success' => false,
                'error' => 'Erreur serveur lors du suivi'
            ];
        }
    }

    /**
     * API Endpoint: Création d'un nouvel envoi
     * POST /api/shipment.php
     */
    public function createShipment(array $data): array {
        try {
            // Validation des données
            $errors = $this->validateShipmentData($data);
            if (!empty($errors)) {
                return [
                    'success' => false,
                    'errors' => $errors
                ];
            }

            // Créer entité Shipment
            $shipment = new Shipment($data);

            // Insérer en base de données
            $sql = "INSERT INTO shipments 
                    (trackingNumber, status, origin, destination, weight, createdAt, updatedAt, customerId) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            
            $shipmentData = $shipment->toArray();
            $params = [
                $shipmentData['trackingNumber'],
                $shipmentData['status'],
                $shipmentData['origin'],
                $shipmentData['destination'],
                $shipmentData['weight'],
                $shipmentData['createdAt'],
                $shipmentData['updatedAt'],
                $shipmentData['customerId']
            ];

            $success = $this->db->execute($sql, $params);

            if ($success) {
                // Envoyer email de confirmation
                $this->sendConfirmationEmail($shipment);

                return [
                    'success' => true,
                    'data' => [
                        'trackingNumber' => $shipment->getTrackingNumber(),
                        'message' => 'Envoi créé avec succès'
                    ]
                ];
            }

            return [
                'success' => false,
                'error' => 'Erreur lors de la création de l\'envoi'
            ];

        } catch (Exception $e) {
            error_log("Erreur création envoi: " . $e->getMessage());
            return [
                'success' => false,
                'error' => 'Erreur serveur'
            ];
        }
    }

    /**
     * API Endpoint: Mise à jour du statut d'un envoi
     * PUT /api/shipment-status.php
     */
    public function updateShipmentStatus(int $id, string $newStatus): bool {
        try {
            // Récupérer l'envoi existant
            $sql = "SELECT * FROM shipments WHERE id = ? LIMIT 1";
            $result = $this->db->query($sql, [$id]);

            if (empty($result)) {
                return false;
            }

            $shipment = new Shipment($result[0]);
            $shipment->updateStatus($newStatus);

            // Mettre à jour en DB
            $updateSql = "UPDATE shipments 
                         SET status = ?, updatedAt = ? 
                         WHERE id = ?";
            
            $shipmentData = $shipment->toArray();
            return $this->db->execute($updateSql, [
                $shipmentData['status'],
                $shipmentData['updatedAt'],
                $id
            ]);

        } catch (Exception $e) {
            error_log("Erreur mise à jour statut: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Validation des données d'envoi
     */
    private function validateShipmentData(array $data): array {
        $errors = [];

        if (empty($data['origin'])) {
            $errors[] = 'Origine requise';
        }

        if (empty($data['destination'])) {
            $errors[] = 'Destination requise';
        }

        if (!isset($data['weight']) || $data['weight'] <= 0) {
            $errors[] = 'Poids invalide';
        }

        return $errors;
    }

    /**
     * Sanitize le numéro de tracking
     */
    private function sanitizeTrackingNumber(string $tracking): string {
        // Supprimer espaces et caractères spéciaux
        return strtoupper(preg_replace('/[^A-Z0-9-]/', '', $tracking));
    }

    /**
     * Synchronisation avec API logistique externe (simulé)
     */
    private function syncWithExternalAPI(Shipment $shipment): void {
        // TODO: Implémenter l'appel API réel
        // Exemple: DHL, FedEx, UPS API
        
        // Simulé pour l'instant
        // $apiResponse = $this->callExternalAPI($shipment->getTrackingNumber());
        // if ($apiResponse['status'] !== $shipment->getStatus()) {
        //     $shipment->updateStatus($apiResponse['status']);
        // }
    }

    /**
     * Envoi email de confirmation
     */
    private function sendConfirmationEmail(Shipment $shipment): void {
        // TODO: Implémenter l'envoi d'email via SMTP
        // mail($customerEmail, "Confirmation envoi", $message);
    }
}
