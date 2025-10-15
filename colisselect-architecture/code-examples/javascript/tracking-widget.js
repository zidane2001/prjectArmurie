/**
 * Widget de Tracking Colisselect
 * 
 * Gère l'interface de suivi des envois avec mise à jour en temps réel,
 * validation côté client et affichage optimisé.
 */

class ColisselectTrackingWidget {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            apiBaseUrl: '/api',
            updateInterval: 30000, // 30 secondes
            maxRetries: 3,
            showMap: true,
            language: 'fr',
            ...options
        };

        this.currentTrackingNumber = null;
        this.updateTimer = null;
        this.retryCount = 0;

        this.init();
    }

    /**
     * Initialise le widget
     */
    init() {
        this.createHTML();
        this.bindEvents();
        this.loadFromURL();
    }

    /**
     * Crée la structure HTML du widget
     */
    createHTML() {
        this.container.innerHTML = `
            <div class="tracking-widget">
                <div class="tracking-form">
                    <h2>Suivre mon envoi</h2>
                    <div class="input-group">
                        <input 
                            type="text" 
                            id="trackingInput" 
                            placeholder="Entrez votre numéro de suivi"
                            class="tracking-input"
                            maxlength="20"
                        >
                        <button id="trackButton" class="track-btn">
                            <span class="btn-text">Suivre</span>
                            <span class="btn-loader" style="display: none;">
                                <i class="spinner"></i>
                            </span>
                        </button>
                    </div>
                    <div class="validation-message" id="validationMessage"></div>
                    <div class="tracking-examples">
                        <small>Exemple: COL16978234561234 ou 1234567890</small>
                    </div>
                </div>

                <div class="tracking-results" id="trackingResults" style="display: none;">
                    <div class="shipment-header">
                        <h3 id="shipmentTitle">Suivi de l'envoi</h3>
                        <div class="shipment-actions">
                            <button id="refreshBtn" class="refresh-btn" title="Actualiser">
                                <i class="icon-refresh"></i>
                            </button>
                            <button id="shareBtn" class="share-btn" title="Partager">
                                <i class="icon-share"></i>
                            </button>
                        </div>
                    </div>

                    <div class="shipment-status">
                        <div class="status-badge" id="statusBadge">
                            <span class="status-icon" id="statusIcon"></span>
                            <span class="status-text" id="statusText"></span>
                        </div>
                        <div class="status-description" id="statusDescription"></div>
                    </div>

                    <div class="shipment-details">
                        <div class="detail-row">
                            <span class="label">Origine:</span>
                            <span class="value" id="originAddress">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Destination:</span>
                            <span class="value" id="destinationAddress">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Service:</span>
                            <span class="value" id="serviceType">-</span>
                        </div>
                        <div class="detail-row">
                            <span class="label">Livraison estimée:</span>
                            <span class="value" id="estimatedDelivery">-</span>
                        </div>
                    </div>

                    <div class="tracking-timeline" id="trackingTimeline">
                        <!-- Timeline sera générée dynamiquement -->
                    </div>

                    <div class="tracking-map" id="trackingMap" style="display: none;">
                        <!-- Carte sera intégrée ici si activée -->
                    </div>
                </div>

                <div class="error-message" id="errorMessage" style="display: none;">
                    <div class="error-content">
                        <i class="icon-error"></i>
                        <span class="error-text"></span>
                        <button class="retry-btn" id="retryBtn">Réessayer</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Lie les événements
     */
    bindEvents() {
        const trackingInput = document.getElementById('trackingInput');
        const trackButton = document.getElementById('trackButton');
        const refreshBtn = document.getElementById('refreshBtn');
        const shareBtn = document.getElementById('shareBtn');
        const retryBtn = document.getElementById('retryBtn');

        // Suivi lors de la saisie
        trackingInput.addEventListener('input', (e) => {
            this.validateInput(e.target.value);
        });

        // Suivi sur Enter
        trackingInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.trackShipment();
            }
        });

        // Bouton de suivi
        trackButton.addEventListener('click', () => {
            this.trackShipment();
        });

        // Actualisation
        refreshBtn?.addEventListener('click', () => {
            this.refreshTracking();
        });

        // Partage
        shareBtn?.addEventListener('click', () => {
            this.shareTracking();
        });

        // Réessayer
        retryBtn?.addEventListener('click', () => {
            this.trackShipment();
        });
    }

    /**
     * Valide le format du numéro de tracking
     */
    validateInput(trackingNumber) {
        const validationMessage = document.getElementById('validationMessage');
        const trackButton = document.getElementById('trackButton');
        
        if (!trackingNumber) {
            validationMessage.textContent = '';
            trackButton.disabled = true;
            return false;
        }

        // Patterns de validation
        const patterns = [
            /^COL\d{14}$/,              // Colisselect
            /^\d{10,12}$/,              // DHL
            /^\d{12,14}$/,              // FedEx
            /^1Z[A-Z0-9]{16}$/,         // UPS
            /^[A-Z]{2}\d{9}[A-Z]{2}$/   // International
        ];

        const isValid = patterns.some(pattern => pattern.test(trackingNumber));

        if (isValid) {
            validationMessage.textContent = '';
            validationMessage.className = 'validation-message';
            trackButton.disabled = false;
        } else {
            validationMessage.textContent = 'Format de numéro invalide';
            validationMessage.className = 'validation-message error';
            trackButton.disabled = true;
        }

        return isValid;
    }

    /**
     * Lance le suivi d'un envoi
     */
    async trackShipment() {
        const trackingInput = document.getElementById('trackingInput');
        const trackingNumber = trackingInput.value.trim().toUpperCase();

        if (!this.validateInput(trackingNumber)) {
            return;
        }

        this.currentTrackingNumber = trackingNumber;
        this.showLoading(true);
        this.hideError();

        try {
            const response = await this.apiCall(`/tracking/${trackingNumber}`);
            
            if (response.success) {
                this.displayTrackingData(response.data);
                this.startAutoUpdate();
                this.updateURL(trackingNumber);
            } else {
                this.showError(response.error || 'Erreur inconnue');
            }

        } catch (error) {
            console.error('Erreur tracking:', error);
            this.showError('Erreur de connexion. Veuillez réessayer.');
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Actualise les données de tracking
     */
    async refreshTracking() {
        if (!this.currentTrackingNumber) return;

        try {
            const response = await this.apiCall(`/tracking/${this.currentTrackingNumber}/refresh`, 'POST');
            
            if (response.success) {
                this.displayTrackingData(response.data);
                this.showNotification('Données mises à jour', 'success');
            } else {
                this.showNotification('Aucune mise à jour disponible', 'info');
            }

        } catch (error) {
            this.showNotification('Erreur lors de la mise à jour', 'error');
        }
    }

    /**
     * Affiche les données de tracking
     */
    displayTrackingData(data) {
        const resultsContainer = document.getElementById('trackingResults');
        
        // Mise à jour du titre
        document.getElementById('shipmentTitle').textContent = 
            `Suivi - ${this.currentTrackingNumber}`;

        // Statut
        this.updateStatus(data.shipment || data);

        // Détails de l'envoi
        this.updateShipmentDetails(data.shipment || data);

        // Timeline des événements
        this.updateTimeline(data.tracking_history || data.events || []);

        // Affichage des résultats
        resultsContainer.style.display = 'block';
        document.querySelector('.tracking-form').style.display = 'none';

        // Carte si activée
        if (this.options.showMap && data.shipment) {
            this.updateMap(data.shipment);
        }
    }

    /**
     * Met à jour l'affichage du statut
     */
    updateStatus(shipment) {
        const statusBadge = document.getElementById('statusBadge');
        const statusIcon = document.getElementById('statusIcon');
        const statusText = document.getElementById('statusText');
        const statusDescription = document.getElementById('statusDescription');

        const statusConfig = {
            'pending': {
                icon: '⏳',
                text: 'En attente',
                description: 'Votre envoi est en cours de préparation',
                class: 'status-pending'
            },
            'picked_up': {
                icon: '📦',
                text: 'Collecté',
                description: 'Votre envoi a été collecté',
                class: 'status-picked-up'
            },
            'in_transit': {
                icon: '🚛',
                text: 'En transit',
                description: 'Votre envoi est en cours d\'acheminement',
                class: 'status-in-transit'
            },
            'out_for_delivery': {
                icon: '🚚',
                text: 'En cours de livraison',
                description: 'Votre envoi est en cours de livraison',
                class: 'status-out-for-delivery'
            },
            'delivered': {
                icon: '✅',
                text: 'Livré',
                description: 'Votre envoi a été livré avec succès',
                class: 'status-delivered'
            },
            'exception': {
                icon: '⚠️',
                text: 'Incident',
                description: 'Un incident est survenu lors du transport',
                class: 'status-exception'
            },
            'returned': {
                icon: '↩️',
                text: 'Retourné',
                description: 'Votre envoi a été retourné à l\'expéditeur',
                class: 'status-returned'
            }
        };

        const config = statusConfig[shipment.status] || statusConfig['pending'];

        statusIcon.textContent = config.icon;
        statusText.textContent = config.text;
        statusDescription.textContent = config.description;
        statusBadge.className = `status-badge ${config.class}`;
    }

    /**
     * Met à jour les détails de l'envoi
     */
    updateShipmentDetails(shipment) {
        document.getElementById('originAddress').textContent = 
            shipment.origin_address || 'Non spécifié';
        
        document.getElementById('destinationAddress').textContent = 
            shipment.destination_address || 'Non spécifié';
        
        document.getElementById('serviceType').textContent = 
            this.formatServiceType(shipment.service_type);
        
        document.getElementById('estimatedDelivery').textContent = 
            shipment.estimated_delivery ? 
                this.formatDate(shipment.estimated_delivery) : 
                'Non disponible';
    }

    /**
     * Met à jour la timeline des événements
     */
    updateTimeline(events) {
        const timeline = document.getElementById('trackingTimeline');
        
        if (!events || events.length === 0) {
            timeline.innerHTML = '<p class="no-events">Aucun événement de suivi disponible</p>';
            return;
        }

        const timelineHTML = events.map((event, index) => {
            const isLatest = index === 0;
            return `
                <div class="timeline-event ${isLatest ? 'latest' : ''}">
                    <div class="event-marker"></div>
                    <div class="event-content">
                        <div class="event-header">
                            <span class="event-status">${event.status || 'Mise à jour'}</span>
                            <span class="event-date">${this.formatDate(event.event_date)}</span>
                        </div>
                        <div class="event-location">${event.location || ''}</div>
                        <div class="event-description">${event.description || ''}</div>
                    </div>
                </div>
            `;
        }).join('');

        timeline.innerHTML = `<div class="timeline">${timelineHTML}</div>`;
    }

    /**
     * Met à jour automatiquement les données
     */
    startAutoUpdate() {
        this.stopAutoUpdate();
        
        if (this.options.updateInterval > 0) {
            this.updateTimer = setInterval(async () => {
                try {
                    const response = await this.apiCall(`/tracking/${this.currentTrackingNumber}/status`);
                    if (response.success) {
                        // Mise à jour silencieuse du statut
                        this.updateStatus(response.data);
                    }
                } catch (error) {
                    console.warn('Erreur mise à jour auto:', error);
                }
            }, this.options.updateInterval);
        }
    }

    /**
     * Arrête la mise à jour automatique
     */
    stopAutoUpdate() {
        if (this.updateTimer) {
            clearInterval(this.updateTimer);
            this.updateTimer = null;
        }
    }

    /**
     * Appel API générique
     */
    async apiCall(endpoint, method = 'GET', data = null) {
        const url = `${this.options.apiBaseUrl}${endpoint}`;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * Affiche/masque le loader
     */
    showLoading(show) {
        const btnText = document.querySelector('.btn-text');
        const btnLoader = document.querySelector('.btn-loader');
        const trackButton = document.getElementById('trackButton');

        if (show) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'inline-block';
            trackButton.disabled = true;
        } else {
            btnText.style.display = 'inline-block';
            btnLoader.style.display = 'none';
            trackButton.disabled = false;
        }
    }

    /**
     * Affiche une erreur
     */
    showError(message) {
        const errorContainer = document.getElementById('errorMessage');
        const errorText = errorContainer.querySelector('.error-text');
        
        errorText.textContent = message;
        errorContainer.style.display = 'block';
        document.getElementById('trackingResults').style.display = 'none';
    }

    /**
     * Masque l'erreur
     */
    hideError() {
        document.getElementById('errorMessage').style.display = 'none';
    }

    /**
     * Utilitaires de formatage
     */
    formatServiceType(serviceType) {
        const types = {
            'standard': 'Standard',
            'express': 'Express',
            'overnight': 'Livraison le lendemain',
            'international': 'International',
            'maritime': 'Transport maritime'
        };
        return types[serviceType] || serviceType;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Gestion de l'URL et historique
     */
    updateURL(trackingNumber) {
        const url = new URL(window.location);
        url.searchParams.set('track', trackingNumber);
        window.history.pushState({}, '', url);
    }

    loadFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const trackingNumber = urlParams.get('track');
        
        if (trackingNumber) {
            document.getElementById('trackingInput').value = trackingNumber;
            this.trackShipment();
        }
    }

    /**
     * Partage du suivi
     */
    shareTracking() {
        if (!this.currentTrackingNumber) return;

        const url = `${window.location.origin}${window.location.pathname}?track=${this.currentTrackingNumber}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Suivi Colisselect',
                text: `Suivez l'envoi ${this.currentTrackingNumber}`,
                url: url
            });
        } else {
            // Fallback: copier dans le presse-papier
            navigator.clipboard.writeText(url).then(() => {
                this.showNotification('Lien copié dans le presse-papier', 'success');
            });
        }
    }

    /**
     * Affiche une notification temporaire
     */
    showNotification(message, type = 'info') {
        // Implémentation simple de notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    /**
     * Nettoyage lors de la destruction
     */
    destroy() {
        this.stopAutoUpdate();
        this.container.innerHTML = '';
    }
}

// Initialisation automatique si l'élément existe
document.addEventListener('DOMContentLoaded', () => {
    const trackingContainer = document.getElementById('colisselect-tracking');
    if (trackingContainer) {
        window.colisselectTracking = new ColisselectTrackingWidget('colisselect-tracking');
    }
});