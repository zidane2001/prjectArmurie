<?php

namespace Colisselect\Models;

use DateTime;
use InvalidArgumentException;

/**
 * Modèle Shipment - Gestion des envois
 * 
 * Représente un envoi avec ses informations de tracking,
 * statut, et méthodes de calcul de coût.
 */
class Shipment
{
    // Constantes de statut
    const STATUS_PENDING = 'pending';
    const STATUS_PICKED_UP = 'picked_up';
    const STATUS_IN_TRANSIT = 'in_transit';
    const STATUS_OUT_FOR_DELIVERY = 'out_for_delivery';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_EXCEPTION = 'exception';
    const STATUS_RETURNED = 'returned';

    // Types de service
    const SERVICE_STANDARD = 'standard';
    const SERVICE_EXPRESS = 'express';
    const SERVICE_OVERNIGHT = 'overnight';
    const SERVICE_INTERNATIONAL = 'international';
    const SERVICE_MARITIME = 'maritime';

    private int $id;
    private string $trackingNumber;
    private string $status;
    private string $serviceType;
    private string $originAddress;
    private string $destinationAddress;
    private float $weight;
    private float $length;
    private float $width;
    private float $height;
    private float $declaredValue;
    private float $shippingCost;
    private ?int $userId;
    private ?DateTime $pickupDate;
    private ?DateTime $estimatedDelivery;
    private DateTime $createdAt;
    private DateTime $updatedAt;

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? 0;
        $this->trackingNumber = $data['tracking_number'] ?? $this->generateTrackingNumber();
        $this->status = $data['status'] ?? self::STATUS_PENDING;
        $this->serviceType = $data['service_type'] ?? self::SERVICE_STANDARD;
        $this->originAddress = $data['origin_address'] ?? '';
        $this->destinationAddress = $data['destination_address'] ?? '';
        $this->weight = (float)($data['weight'] ?? 0);
        $this->length = (float)($data['length'] ?? 0);
        $this->width = (float)($data['width'] ?? 0);
        $this->height = (float)($data['height'] ?? 0);
        $this->declaredValue = (float)($data['declared_value'] ?? 0);
        $this->shippingCost = (float)($data['shipping_cost'] ?? 0);
        $this->userId = $data['user_id'] ?? null;
        
        $this->pickupDate = isset($data['pickup_date']) ? 
            new DateTime($data['pickup_date']) : null;
        $this->estimatedDelivery = isset($data['estimated_delivery']) ? 
            new DateTime($data['estimated_delivery']) : null;
        
        $this->createdAt = isset($data['created_at']) ? 
            new DateTime($data['created_at']) : new DateTime();
        $this->updatedAt = isset($data['updated_at']) ? 
            new DateTime($data['updated_at']) : new DateTime();
    }

    /**
     * Génère un numéro de tracking unique
     */
    public function generateTrackingNumber(): string
    {
        $prefix = 'COL';
        $timestamp = time();
        $random = str_pad(mt_rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        return $prefix . $timestamp . $random;
    }

    /**
     * Met à jour le statut de l'envoi et ajoute un événement de tracking
     */
    public function updateStatus(string $status, string $location = '', string $description = ''): void
    {
        if (!$this->isValidStatus($status)) {
            throw new InvalidArgumentException("Statut invalide: $status");
        }

        $this->status = $status;
        $this->updatedAt = new DateTime();

        // Ajouter événement de tracking
        $trackingEvent = new TrackingEvent([
            'shipment_id' => $this->id,
            'status' => $status,
            'location' => $location,
            'description' => $description,
            'event_date' => new DateTime()
        ]);

        // Sauvegarder l'événement (via repository)
        // TrackingEventRepository::save($trackingEvent);
    }

    /**
     * Calcule le coût d'expédition basé sur le poids, dimensions et service
     */
    public function calculateCost(): float
    {
        $rateCalculator = new RateCalculator();
        
        $cost = $rateCalculator->calculateRate(
            $this->originAddress,
            $this->destinationAddress,
            $this->weight,
            ['length' => $this->length, 'width' => $this->width, 'height' => $this->height],
            $this->serviceType
        );

        $this->shippingCost = $cost;
        return $cost;
    }

    /**
     * Vérifie si l'envoi est livré
     */
    public function isDelivered(): bool
    {
        return $this->status === self::STATUS_DELIVERED;
    }

    /**
     * Calcule le volume en m³
     */
    public function getVolume(): float
    {
        return ($this->length * $this->width * $this->height) / 1000000; // cm³ to m³
    }

    /**
     * Obtient l'historique de tracking
     */
    public function getTrackingHistory(): array
    {
        // Simulation - en réalité, appellerait le repository
        return TrackingEventRepository::findByShipmentId($this->id);
    }

    /**
     * Valide un statut
     */
    private function isValidStatus(string $status): bool
    {
        $validStatuses = [
            self::STATUS_PENDING,
            self::STATUS_PICKED_UP,
            self::STATUS_IN_TRANSIT,
            self::STATUS_OUT_FOR_DELIVERY,
            self::STATUS_DELIVERED,
            self::STATUS_EXCEPTION,
            self::STATUS_RETURNED
        ];

        return in_array($status, $validStatuses);
    }

    /**
     * Convertit en tableau pour JSON
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'tracking_number' => $this->trackingNumber,
            'status' => $this->status,
            'service_type' => $this->serviceType,
            'origin_address' => $this->originAddress,
            'destination_address' => $this->destinationAddress,
            'weight' => $this->weight,
            'dimensions' => [
                'length' => $this->length,
                'width' => $this->width,
                'height' => $this->height,
                'volume' => $this->getVolume()
            ],
            'declared_value' => $this->declaredValue,
            'shipping_cost' => $this->shippingCost,
            'pickup_date' => $this->pickupDate?->format('Y-m-d H:i:s'),
            'estimated_delivery' => $this->estimatedDelivery?->format('Y-m-d H:i:s'),
            'created_at' => $this->createdAt->format('Y-m-d H:i:s'),
            'updated_at' => $this->updatedAt->format('Y-m-d H:i:s'),
            'is_delivered' => $this->isDelivered()
        ];
    }

    // Getters et Setters
    public function getId(): int { return $this->id; }
    public function setId(int $id): void { $this->id = $id; }

    public function getTrackingNumber(): string { return $this->trackingNumber; }
    public function setTrackingNumber(string $trackingNumber): void { $this->trackingNumber = $trackingNumber; }

    public function getStatus(): string { return $this->status; }
    
    public function getServiceType(): string { return $this->serviceType; }
    public function setServiceType(string $serviceType): void { $this->serviceType = $serviceType; }

    public function getOriginAddress(): string { return $this->originAddress; }
    public function setOriginAddress(string $originAddress): void { $this->originAddress = $originAddress; }

    public function getDestinationAddress(): string { return $this->destinationAddress; }
    public function setDestinationAddress(string $destinationAddress): void { $this->destinationAddress = $destinationAddress; }

    public function getWeight(): float { return $this->weight; }
    public function setWeight(float $weight): void { $this->weight = $weight; }

    public function getShippingCost(): float { return $this->shippingCost; }
    public function setShippingCost(float $shippingCost): void { $this->shippingCost = $shippingCost; }

    public function getUserId(): ?int { return $this->userId; }
    public function setUserId(?int $userId): void { $this->userId = $userId; }

    public function getPickupDate(): ?DateTime { return $this->pickupDate; }
    public function setPickupDate(?DateTime $pickupDate): void { $this->pickupDate = $pickupDate; }

    public function getEstimatedDelivery(): ?DateTime { return $this->estimatedDelivery; }
    public function setEstimatedDelivery(?DateTime $estimatedDelivery): void { $this->estimatedDelivery = $estimatedDelivery; }
}