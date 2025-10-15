<?php

namespace Colisselect\Controllers;

use Colisselect\Models\Shipment;
use Colisselect\Repositories\ShipmentRepository;
use Colisselect\Services\CacheService;
use Colisselect\Services\ExternalAPIService;
use Exception;

/**
 * Contrôleur de Tracking - Gestion du suivi des envois
 * 
 * Gère les requêtes de suivi d'envois avec cache et intégration APIs externes
 */
class TrackingController extends BaseController
{
    private ShipmentRepository $shipmentRepository;
    private CacheService $cacheService;
    private ExternalAPIService $externalAPIService;

    public function __construct(
        ShipmentRepository $shipmentRepository,
        CacheService $cacheService,
        ExternalAPIService $externalAPIService
    ) {
        $this->shipmentRepository = $shipmentRepository;
        $this->cacheService = $cacheService;
        $this->externalAPIService = $externalAPIService;
    }

    /**
     * Recherche un envoi par numéro de tracking
     * GET /api/tracking/{trackingNumber}
     */
    public function track(string $trackingNumber): void
    {
        try {
            // Validation du format du numéro de tracking
            if (!$this->isValidTrackingNumber($trackingNumber)) {
                $this->jsonResponse([
                    'error' => 'Format de numéro de tracking invalide',
                    'code' => 'INVALID_FORMAT'
                ], 400);
                return;
            }

            // Vérification du cache
            $cacheKey = "tracking:{$trackingNumber}";
            $cachedData = $this->cacheService->get($cacheKey);
            
            if ($cachedData !== null) {
                $this->jsonResponse([
                    'success' => true,
                    'data' => $cachedData,
                    'source' => 'cache'
                ]);
                return;
            }

            // Recherche en base de données locale
            $shipment = $this->shipmentRepository->findByTrackingNumber($trackingNumber);
            
            if ($shipment !== null) {
                // Mise à jour depuis l'API externe (asynchrone si possible)
                $this->updateFromExternalAPI($shipment);
                
                // Récupération de l'historique de tracking
                $trackingHistory = $this->shipmentRepository->getTrackingHistory($shipment->getId());
                
                $responseData = [
                    'shipment' => $shipment->toArray(),
                    'tracking_history' => $trackingHistory,
                    'last_update' => date('Y-m-d H:i:s')
                ];

                // Mise en cache (TTL: 15 minutes)
                $this->cacheService->set($cacheKey, $responseData, 900);

                $this->jsonResponse([
                    'success' => true,
                    'data' => $responseData,
                    'source' => 'database'
                ]);
                return;
            }

            // Recherche via APIs externes uniquement
            $externalData = $this->searchExternalAPIs($trackingNumber);
            
            if ($externalData !== null) {
                // Cache temporaire des données externes
                $this->cacheService->set($cacheKey, $externalData, 300); // 5 minutes

                $this->jsonResponse([
                    'success' => true,
                    'data' => $externalData,
                    'source' => 'external_api'
                ]);
                return;
            }

            // Aucun résultat trouvé
            $this->jsonResponse([
                'error' => 'Numéro de tracking non trouvé',
                'code' => 'NOT_FOUND',
                'tracking_number' => $trackingNumber
            ], 404);

        } catch (Exception $e) {
            $this->logError('Erreur lors du tracking', [
                'tracking_number' => $trackingNumber,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            $this->jsonResponse([
                'error' => 'Erreur interne du serveur',
                'code' => 'INTERNAL_ERROR'
            ], 500);
        }
    }

    /**
     * Obtient uniquement le statut (pour polling léger)
     * GET /api/tracking/{trackingNumber}/status
     */
    public function getStatus(string $trackingNumber): void
    {
        try {
            $shipment = $this->shipmentRepository->findByTrackingNumber($trackingNumber);
            
            if ($shipment === null) {
                $this->jsonResponse([
                    'error' => 'Envoi non trouvé',
                    'code' => 'NOT_FOUND'
                ], 404);
                return;
            }

            $this->jsonResponse([
                'success' => true,
                'data' => [
                    'tracking_number' => $shipment->getTrackingNumber(),
                    'status' => $shipment->getStatus(),
                    'last_update' => $shipment->getUpdatedAt()->format('Y-m-d H:i:s')
                ]
            ]);

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors de la récupération du statut',
                'code' => 'INTERNAL_ERROR'
            ], 500);
        }
    }

    /**
     * Mise à jour manuelle depuis les APIs externes
     * POST /api/tracking/{trackingNumber}/refresh
     */
    public function refresh(string $trackingNumber): void
    {
        try {
            $shipment = $this->shipmentRepository->findByTrackingNumber($trackingNumber);
            
            if ($shipment === null) {
                $this->jsonResponse([
                    'error' => 'Envoi non trouvé',
                    'code' => 'NOT_FOUND'
                ], 404);
                return;
            }

            // Force la mise à jour depuis l'API externe
            $updated = $this->updateFromExternalAPI($shipment, true);

            if ($updated) {
                // Invalider le cache
                $cacheKey = "tracking:{$trackingNumber}";
                $this->cacheService->delete($cacheKey);

                $this->jsonResponse([
                    'success' => true,
                    'message' => 'Données mises à jour avec succès',
                    'data' => $shipment->toArray()
                ]);
            } else {
                $this->jsonResponse([
                    'success' => false,
                    'message' => 'Aucune mise à jour disponible'
                ]);
            }

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors de la mise à jour',
                'code' => 'UPDATE_ERROR'
            ], 500);
        }
    }

    /**
     * Valide le format du numéro de tracking
     */
    private function isValidTrackingNumber(string $trackingNumber): bool
    {
        // Format Colisselect: COL + timestamp + 4 chiffres
        if (preg_match('/^COL\d{14}$/', $trackingNumber)) {
            return true;
        }

        // Formats externes (DHL, FedEx, UPS, etc.)
        $externalPatterns = [
            '/^\d{10,12}$/',           // DHL
            '/^\d{12,14}$/',           // FedEx
            '/^1Z[A-Z0-9]{16}$/',      // UPS
            '/^[A-Z]{2}\d{9}[A-Z]{2}$/' // Poste internationale
        ];

        foreach ($externalPatterns as $pattern) {
            if (preg_match($pattern, $trackingNumber)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Met à jour les données depuis l'API externe
     */
    private function updateFromExternalAPI(Shipment $shipment, bool $forceUpdate = false): bool
    {
        try {
            // Vérifier si une mise à jour est nécessaire
            $lastUpdate = $shipment->getUpdatedAt();
            $now = new \DateTime();
            $timeDiff = $now->getTimestamp() - $lastUpdate->getTimestamp();

            // Mise à jour seulement si > 15 minutes ou forcée
            if (!$forceUpdate && $timeDiff < 900) {
                return false;
            }

            // Appel API externe
            $externalData = $this->externalAPIService->getTrackingData(
                $shipment->getTrackingNumber()
            );

            if ($externalData === null) {
                return false;
            }

            // Mise à jour du statut si différent
            if ($externalData['status'] !== $shipment->getStatus()) {
                $shipment->updateStatus(
                    $externalData['status'],
                    $externalData['location'] ?? '',
                    $externalData['description'] ?? ''
                );

                // Sauvegarde en base
                $this->shipmentRepository->save($shipment);
                return true;
            }

            return false;

        } catch (Exception $e) {
            $this->logError('Erreur mise à jour API externe', [
                'tracking_number' => $shipment->getTrackingNumber(),
                'error' => $e->getMessage()
            ]);
            return false;
        }
    }

    /**
     * Recherche dans les APIs externes
     */
    private function searchExternalAPIs(string $trackingNumber): ?array
    {
        try {
            $externalData = $this->externalAPIService->getTrackingData($trackingNumber);
            
            if ($externalData !== null) {
                return [
                    'tracking_number' => $trackingNumber,
                    'status' => $externalData['status'],
                    'location' => $externalData['location'] ?? '',
                    'description' => $externalData['description'] ?? '',
                    'estimated_delivery' => $externalData['estimated_delivery'] ?? null,
                    'tracking_history' => $externalData['events'] ?? [],
                    'carrier' => $externalData['carrier'] ?? 'external',
                    'last_update' => date('Y-m-d H:i:s')
                ];
            }

            return null;

        } catch (Exception $e) {
            $this->logError('Erreur recherche API externe', [
                'tracking_number' => $trackingNumber,
                'error' => $e->getMessage()
            ]);
            return null;
        }
    }
}