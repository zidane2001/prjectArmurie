<?php

namespace Colisselect\Controllers;

use Colisselect\Models\Quote;
use Colisselect\Repositories\QuoteRepository;
use Colisselect\Services\RateCalculatorService;
use Colisselect\Services\EmailService;
use Colisselect\Services\ValidationService;
use Exception;

/**
 * Contrôleur de Devis - Gestion des demandes de devis
 * 
 * Gère la génération, sauvegarde et envoi de devis personnalisés
 */
class QuoteController extends BaseController
{
    private QuoteRepository $quoteRepository;
    private RateCalculatorService $rateCalculator;
    private EmailService $emailService;
    private ValidationService $validator;

    public function __construct(
        QuoteRepository $quoteRepository,
        RateCalculatorService $rateCalculator,
        EmailService $emailService,
        ValidationService $validator
    ) {
        $this->quoteRepository = $quoteRepository;
        $this->rateCalculator = $rateCalculator;
        $this->emailService = $emailService;
        $this->validator = $validator;
    }

    /**
     * Génère un nouveau devis
     * POST /api/quotes
     */
    public function create(): void
    {
        try {
            $requestData = $this->getJsonInput();

            // Validation des données d'entrée
            $validationResult = $this->validator->validateQuoteRequest($requestData);
            
            if (!$validationResult->isValid()) {
                $this->jsonResponse([
                    'error' => 'Données invalides',
                    'code' => 'VALIDATION_ERROR',
                    'errors' => $validationResult->getErrors()
                ], 400);
                return;
            }

            $validatedData = $validationResult->getData();

            // Calcul du tarif
            $rateData = $this->rateCalculator->calculateRate(
                $validatedData['origin_country'],
                $validatedData['origin_city'],
                $validatedData['destination_country'],
                $validatedData['destination_city'],
                $validatedData['weight'],
                $validatedData['dimensions'],
                $validatedData['service_type']
            );

            // Création du devis
            $quote = new Quote([
                'origin_country' => $validatedData['origin_country'],
                'origin_city' => $validatedData['origin_city'],
                'destination_country' => $validatedData['destination_country'],
                'destination_city' => $validatedData['destination_city'],
                'weight' => $validatedData['weight'],
                'length' => $validatedData['dimensions']['length'],
                'width' => $validatedData['dimensions']['width'],
                'height' => $validatedData['dimensions']['height'],
                'service_type' => $validatedData['service_type'],
                'price' => $rateData['total_price'],
                'currency' => $rateData['currency'],
                'customer_email' => $validatedData['customer_email'],
                'customer_name' => $validatedData['customer_name'] ?? '',
                'customer_phone' => $validatedData['customer_phone'] ?? '',
                'valid_until' => (new \DateTime())->add(new \DateInterval('P7D')) // 7 jours
            ]);

            // Sauvegarde en base de données
            $quoteId = $this->quoteRepository->save($quote);
            $quote->setId($quoteId);

            // Envoi du devis par email (asynchrone si possible)
            $this->sendQuoteEmail($quote, $rateData);

            // Réponse au client
            $this->jsonResponse([
                'success' => true,
                'data' => [
                    'quote_id' => $quote->getId(),
                    'price' => $quote->getFormattedPrice(),
                    'currency' => $quote->getCurrency(),
                    'valid_until' => $quote->getValidUntil()->format('Y-m-d H:i:s'),
                    'breakdown' => $rateData['breakdown'],
                    'estimated_transit_time' => $rateData['estimated_transit_time'],
                    'service_features' => $rateData['service_features']
                ]
            ]);

        } catch (Exception $e) {
            $this->logError('Erreur création devis', [
                'request_data' => $requestData ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            $this->jsonResponse([
                'error' => 'Erreur lors de la génération du devis',
                'code' => 'QUOTE_CREATION_ERROR'
            ], 500);
        }
    }

    /**
     * Récupère un devis existant
     * GET /api/quotes/{quoteId}
     */
    public function get(int $quoteId): void
    {
        try {
            $quote = $this->quoteRepository->findById($quoteId);

            if ($quote === null) {
                $this->jsonResponse([
                    'error' => 'Devis non trouvé',
                    'code' => 'QUOTE_NOT_FOUND'
                ], 404);
                return;
            }

            $this->jsonResponse([
                'success' => true,
                'data' => [
                    'quote' => $quote->toArray(),
                    'is_valid' => $quote->isValid(),
                    'expires_in_hours' => $quote->getExpiresInHours()
                ]
            ]);

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors de la récupération du devis',
                'code' => 'QUOTE_RETRIEVAL_ERROR'
            ], 500);
        }
    }

    /**
     * Convertit un devis en commande
     * POST /api/quotes/{quoteId}/convert
     */
    public function convert(int $quoteId): void
    {
        try {
            $quote = $this->quoteRepository->findById($quoteId);

            if ($quote === null) {
                $this->jsonResponse([
                    'error' => 'Devis non trouvé',
                    'code' => 'QUOTE_NOT_FOUND'
                ], 404);
                return;
            }

            if (!$quote->isValid()) {
                $this->jsonResponse([
                    'error' => 'Devis expiré',
                    'code' => 'QUOTE_EXPIRED',
                    'expired_at' => $quote->getValidUntil()->format('Y-m-d H:i:s')
                ], 400);
                return;
            }

            // Conversion en envoi
            $shipment = $quote->convertToShipment();
            
            // Marquer le devis comme converti
            $quote->setIsConverted(true);
            $this->quoteRepository->save($quote);

            $this->jsonResponse([
                'success' => true,
                'data' => [
                    'shipment_id' => $shipment->getId(),
                    'tracking_number' => $shipment->getTrackingNumber(),
                    'message' => 'Devis converti en commande avec succès'
                ]
            ]);

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors de la conversion',
                'code' => 'CONVERSION_ERROR'
            ], 500);
        }
    }

    /**
     * Calcul rapide de tarif (sans sauvegarde)
     * POST /api/quotes/calculate
     */
    public function calculate(): void
    {
        try {
            $requestData = $this->getJsonInput();

            // Validation minimale pour calcul rapide
            $validationResult = $this->validator->validateRateCalculation($requestData);
            
            if (!$validationResult->isValid()) {
                $this->jsonResponse([
                    'error' => 'Données invalides',
                    'errors' => $validationResult->getErrors()
                ], 400);
                return;
            }

            $validatedData = $validationResult->getData();

            // Calcul du tarif uniquement
            $rateData = $this->rateCalculator->calculateRate(
                $validatedData['origin_country'],
                $validatedData['origin_city'] ?? '',
                $validatedData['destination_country'],
                $validatedData['destination_city'] ?? '',
                $validatedData['weight'],
                $validatedData['dimensions'],
                $validatedData['service_type']
            );

            $this->jsonResponse([
                'success' => true,
                'data' => [
                    'estimated_price' => $rateData['total_price'],
                    'currency' => $rateData['currency'],
                    'breakdown' => $rateData['breakdown'],
                    'estimated_transit_time' => $rateData['estimated_transit_time'],
                    'service_features' => $rateData['service_features']
                ]
            ]);

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors du calcul',
                'code' => 'CALCULATION_ERROR'
            ], 500);
        }
    }

    /**
     * Renvoie un devis par email
     * POST /api/quotes/{quoteId}/resend
     */
    public function resend(int $quoteId): void
    {
        try {
            $quote = $this->quoteRepository->findById($quoteId);

            if ($quote === null) {
                $this->jsonResponse([
                    'error' => 'Devis non trouvé',
                    'code' => 'QUOTE_NOT_FOUND'
                ], 404);
                return;
            }

            // Recalcul pour données actualisées
            $rateData = $this->rateCalculator->calculateRate(
                $quote->getOriginCountry(),
                $quote->getOriginCity(),
                $quote->getDestinationCountry(),
                $quote->getDestinationCity(),
                $quote->getWeight(),
                $quote->getDimensions(),
                $quote->getServiceType()
            );

            $this->sendQuoteEmail($quote, $rateData);

            $this->jsonResponse([
                'success' => true,
                'message' => 'Devis renvoyé par email avec succès'
            ]);

        } catch (Exception $e) {
            $this->jsonResponse([
                'error' => 'Erreur lors du renvoi',
                'code' => 'RESEND_ERROR'
            ], 500);
        }
    }

    /**
     * Envoie le devis par email
     */
    private function sendQuoteEmail(Quote $quote, array $rateData): void
    {
        try {
            $emailData = [
                'quote' => $quote->toArray(),
                'rate_breakdown' => $rateData['breakdown'],
                'service_features' => $rateData['service_features'],
                'company_info' => [
                    'name' => 'Colisselect',
                    'website' => 'https://colisselect.com',
                    'phone' => '+33 1 23 45 67 89',
                    'email' => 'contact@colisselect.com'
                ]
            ];

            $this->emailService->sendQuoteEmail(
                $quote->getCustomerEmail(),
                $quote->getCustomerName(),
                $emailData
            );

        } catch (Exception $e) {
            $this->logError('Erreur envoi email devis', [
                'quote_id' => $quote->getId(),
                'customer_email' => $quote->getCustomerEmail(),
                'error' => $e->getMessage()
            ]);
            
            // Ne pas faire échouer la création du devis pour un problème d'email
        }
    }

    /**
     * Obtient les données JSON de la requête
     */
    private function getJsonInput(): array
    {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('JSON invalide: ' . json_last_error_msg());
        }

        return $data ?? [];
    }
}