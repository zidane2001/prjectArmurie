<?php
/**
 * Entité Shipment - Représente un envoi
 * Couche: Modèle de données
 */

class Shipment {
    private int $id;
    private string $trackingNumber;
    private string $status;
    private string $origin;
    private string $destination;
    private float $weight;
    private DateTime $createdAt;
    private DateTime $updatedAt;
    private ?int $customerId;

    // Statuts possibles
    const STATUS_PENDING = 'pending';
    const STATUS_IN_TRANSIT = 'in_transit';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_CANCELLED = 'cancelled';

    /**
     * Constructeur - Initialise l'envoi avec des données
     * @param array $data Données de l'envoi depuis DB ou formulaire
     */
    public function __construct(array $data) {
        $this->id = $data['id'] ?? 0;
        $this->trackingNumber = $data['trackingNumber'] ?? $this->generateTrackingNumber();
        $this->status = $data['status'] ?? self::STATUS_PENDING;
        $this->origin = $data['origin'] ?? '';
        $this->destination = $data['destination'] ?? '';
        $this->weight = $data['weight'] ?? 0.0;
        $this->createdAt = isset($data['createdAt']) 
            ? new DateTime($data['createdAt']) 
            : new DateTime();
        $this->updatedAt = isset($data['updatedAt']) 
            ? new DateTime($data['updatedAt']) 
            : new DateTime();
        $this->customerId = $data['customerId'] ?? null;
    }

    /**
     * Génère un numéro de tracking unique
     * Format: CSEL-YYYYMMDD-XXXXX
     */
    private function generateTrackingNumber(): string {
        $date = date('Ymd');
        $random = strtoupper(substr(md5(uniqid(mt_rand(), true)), 0, 5));
        return "CSEL-{$date}-{$random}";
    }

    /**
     * Récupère le statut actuel
     */
    public function getStatus(): string {
        return $this->status;
    }

    /**
     * Met à jour le statut de l'envoi
     */
    public function updateStatus(string $newStatus): void {
        $validStatuses = [
            self::STATUS_PENDING,
            self::STATUS_IN_TRANSIT,
            self::STATUS_DELIVERED,
            self::STATUS_CANCELLED
        ];

        if (!in_array($newStatus, $validStatuses)) {
            throw new InvalidArgumentException("Statut invalide: {$newStatus}");
        }

        $this->status = $newStatus;
        $this->updatedAt = new DateTime();
    }

    /**
     * Retourne les informations complètes de tracking
     */
    public function getTrackingInfo(): array {
        return [
            'trackingNumber' => $this->trackingNumber,
            'status' => $this->status,
            'origin' => $this->origin,
            'destination' => $this->destination,
            'weight' => $this->weight,
            'createdAt' => $this->createdAt->format('Y-m-d H:i:s'),
            'updatedAt' => $this->updatedAt->format('Y-m-d H:i:s'),
            'estimatedDelivery' => $this->calculateEstimatedDelivery()
        ];
    }

    /**
     * Calcule la date de livraison estimée
     * Logique simplifiée: +5 jours pour maritime, +2 jours pour aérien
     */
    private function calculateEstimatedDelivery(): string {
        $deliveryDate = clone $this->createdAt;
        // Logique simple: +3 jours en moyenne
        $deliveryDate->modify('+3 days');
        return $deliveryDate->format('Y-m-d');
    }

    // Getters
    public function getId(): int { return $this->id; }
    public function getTrackingNumber(): string { return $this->trackingNumber; }
    public function getOrigin(): string { return $this->origin; }
    public function getDestination(): string { return $this->destination; }
    public function getWeight(): float { return $this->weight; }
    public function getCustomerId(): ?int { return $this->customerId; }

    /**
     * Convertit l'objet en tableau pour stockage DB
     */
    public function toArray(): array {
        return [
            'id' => $this->id,
            'trackingNumber' => $this->trackingNumber,
            'status' => $this->status,
            'origin' => $this->origin,
            'destination' => $this->destination,
            'weight' => $this->weight,
            'createdAt' => $this->createdAt->format('Y-m-d H:i:s'),
            'updatedAt' => $this->updatedAt->format('Y-m-d H:i:s'),
            'customerId' => $this->customerId
        ];
    }
}
