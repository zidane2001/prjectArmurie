/**
 * Module de Tracking - Frontend JavaScript
 * Gère le suivi des envois côté client
 */

(function($) {
    'use strict';

    /**
     * Classe TrackingModule
     */
    class TrackingModule {
        constructor() {
            this.apiUrl = '/api/track.php';
            this.trackingForm = $('#tracking-form');
            this.resultsContainer = $('#tracking-results');
            this.loadingSpinner = $('#tracking-loading');
            
            this.init();
        }

        /**
         * Initialisation du module
         */
        init() {
            this.bindEvents();
            this.checkUrlParams();
        }

        /**
         * Attacher les événements
         */
        bindEvents() {
            // Soumission du formulaire
            this.trackingForm.on('submit', (e) => {
                e.preventDefault();
                this.handleTrackingSubmit();
            });

            // Validation temps réel
            $('#tracking-number').on('input', (e) => {
                this.validateTrackingNumber(e.target.value);
            });
        }

        /**
         * Vérifier si un numéro de tracking est dans l'URL
         */
        checkUrlParams() {
            const urlParams = new URLSearchParams(window.location.search);
            const trackingNumber = urlParams.get('tracking');
            
            if (trackingNumber) {
                $('#tracking-number').val(trackingNumber);
                this.trackShipment(trackingNumber);
            }
        }

        /**
         * Gérer la soumission du formulaire
         */
        handleTrackingSubmit() {
            const trackingNumber = $('#tracking-number').val().trim();
            
            if (!this.validateTrackingNumber(trackingNumber)) {
                this.showError('Numéro de tracking invalide');
                return;
            }

            this.trackShipment(trackingNumber);
        }

        /**
         * Valider le format du numéro de tracking
         */
        validateTrackingNumber(trackingNumber) {
            // Format: CSEL-YYYYMMDD-XXXXX
            const pattern = /^CSEL-\d{8}-[A-Z0-9]{5}$/;
            const isValid = pattern.test(trackingNumber);

            // Afficher feedback visuel
            const input = $('#tracking-number');
            if (trackingNumber.length > 0) {
                input.toggleClass('is-valid', isValid);
                input.toggleClass('is-invalid', !isValid);
            }

            return isValid;
        }

        /**
         * Appel API pour suivre un envoi
         */
        async trackShipment(trackingNumber) {
            try {
                this.showLoading(true);
                this.clearResults();

                const response = await $.ajax({
                    url: this.apiUrl,
                    method: 'GET',
                    data: { tracking: trackingNumber },
                    dataType: 'json'
                });

                if (response.success) {
                    this.displayTrackingInfo(response.data);
                } else {
                    this.showError(response.error || 'Envoi non trouvé');
                }

            } catch (error) {
                console.error('Erreur tracking:', error);
                this.showError('Erreur lors de la récupération des données');
            } finally {
                this.showLoading(false);
            }
        }

        /**
         * Afficher les informations de tracking
         */
        displayTrackingInfo(data) {
            const statusClass = this.getStatusClass(data.status);
            const statusLabel = this.getStatusLabel(data.status);

            const html = `
                <div class="tracking-result card">
                    <div class="card-header bg-${statusClass}">
                        <h4 class="mb-0">
                            <i class="fas fa-shipping-fast"></i>
                            ${data.trackingNumber}
                        </h4>
                    </div>
                    <div class="card-body">
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <strong>Statut:</strong>
                                <span class="badge badge-${statusClass} ml-2">
                                    ${statusLabel}
                                </span>
                            </div>
                            <div class="col-md-6">
                                <strong>Livraison estimée:</strong>
                                <span>${this.formatDate(data.estimatedDelivery)}</span>
                            </div>
                        </div>
                        
                        <div class="row mb-3">
                            <div class="col-md-6">
                                <strong>Origine:</strong> ${data.origin}
                            </div>
                            <div class="col-md-6">
                                <strong>Destination:</strong> ${data.destination}
                            </div>
                        </div>

                        <div class="tracking-timeline">
                            ${this.renderTimeline(data)}
                        </div>

                        <div class="mt-3 text-muted">
                            <small>
                                Dernière mise à jour: ${this.formatDateTime(data.updatedAt)}
                            </small>
                        </div>
                    </div>
                </div>
            `;

            this.resultsContainer.html(html).fadeIn();
        }

        /**
         * Générer une timeline visuelle du statut
         */
        renderTimeline(data) {
            const statuses = ['pending', 'in_transit', 'delivered'];
            const currentIndex = statuses.indexOf(data.status);

            let html = '<div class="status-timeline">';
            
            statuses.forEach((status, index) => {
                const isActive = index <= currentIndex;
                const iconClass = isActive ? 'fas' : 'far';
                
                html += `
                    <div class="timeline-step ${isActive ? 'active' : ''}">
                        <div class="timeline-icon">
                            <i class="${iconClass} fa-check-circle"></i>
                        </div>
                        <div class="timeline-label">
                            ${this.getStatusLabel(status)}
                        </div>
                    </div>
                `;
            });

            html += '</div>';
            return html;
        }

        /**
         * Obtenir la classe CSS pour un statut
         */
        getStatusClass(status) {
            const classes = {
                'pending': 'warning',
                'in_transit': 'info',
                'delivered': 'success',
                'cancelled': 'danger'
            };
            return classes[status] || 'secondary';
        }

        /**
         * Obtenir le label français d'un statut
         */
        getStatusLabel(status) {
            const labels = {
                'pending': 'En attente',
                'in_transit': 'En transit',
                'delivered': 'Livré',
                'cancelled': 'Annulé'
            };
            return labels[status] || status;
        }

        /**
         * Formater une date
         */
        formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        /**
         * Formater date et heure
         */
        formatDateTime(dateString) {
            const date = new Date(dateString);
            return date.toLocaleString('fr-FR');
        }

        /**
         * Afficher une erreur
         */
        showError(message) {
            const html = `
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="fas fa-exclamation-circle"></i>
                    ${message}
                    <button type="button" class="close" data-dismiss="alert">
                        <span>&times;</span>
                    </button>
                </div>
            `;
            this.resultsContainer.html(html).fadeIn();
        }

        /**
         * Afficher/masquer le spinner de chargement
         */
        showLoading(show) {
            this.loadingSpinner.toggle(show);
            this.trackingForm.find('button[type="submit"]').prop('disabled', show);
        }

        /**
         * Effacer les résultats
         */
        clearResults() {
            this.resultsContainer.fadeOut(() => {
                this.resultsContainer.html('');
            });
        }
    }

    /**
     * Initialiser le module au chargement du DOM
     */
    $(document).ready(function() {
        if ($('#tracking-form').length) {
            new TrackingModule();
        }
    });

})(jQuery);
