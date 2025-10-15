/**
 * Module de Génération de Devis - Frontend JavaScript
 * Gère les demandes de devis côté client
 */

(function($) {
    'use strict';

    /**
     * Classe QuoteModule
     */
    class QuoteModule {
        constructor() {
            this.apiUrl = '/api/quote.php';
            this.quoteForm = $('#quote-form');
            this.resultsContainer = $('#quote-results');
            this.loadingSpinner = $('#quote-loading');
            
            this.init();
        }

        /**
         * Initialisation
         */
        init() {
            this.bindEvents();
            this.loadCountries();
        }

        /**
         * Attacher les événements
         */
        bindEvents() {
            // Soumission du formulaire
            this.quoteForm.on('submit', (e) => {
                e.preventDefault();
                this.handleQuoteSubmit();
            });

            // Calcul temps réel lors de la modification des champs
            this.quoteForm.find('input, select').on('change', () => {
                this.calculateEstimate();
            });

            // Validation poids
            $('#weight').on('input', (e) => {
                this.validateWeight(e.target.value);
            });
        }

        /**
         * Charger la liste des pays
         */
        loadCountries() {
            // Simulé - en production, charger depuis l'API
            const countries = [
                { value: 'france', text: 'France', zone: 'europe' },
                { value: 'germany', text: 'Allemagne', zone: 'europe' },
                { value: 'senegal', text: 'Sénégal', zone: 'afrique' },
                { value: 'usa', text: 'États-Unis', zone: 'amerique' },
                { value: 'china', text: 'Chine', zone: 'asie' },
                { value: 'australia', text: 'Australie', zone: 'oceanie' }
            ];

            const originSelect = $('#origin');
            const destinationSelect = $('#destination');

            countries.forEach(country => {
                const option = `<option value="${country.value}" data-zone="${country.zone}">
                    ${country.text}
                </option>`;
                originSelect.append(option);
                destinationSelect.append(option);
            });
        }

        /**
         * Valider le poids
         */
        validateWeight(weight) {
            const isValid = weight > 0 && weight <= 10000;
            const input = $('#weight');
            
            input.toggleClass('is-valid', isValid);
            input.toggleClass('is-invalid', !isValid);

            return isValid;
        }

        /**
         * Gérer la soumission du formulaire
         */
        async handleQuoteSubmit() {
            const formData = this.getFormData();
            
            if (!this.validateFormData(formData)) {
                this.showError('Veuillez remplir tous les champs correctement');
                return;
            }

            await this.generateQuote(formData);
        }

        /**
         * Récupérer les données du formulaire
         */
        getFormData() {
            return {
                weight: parseFloat($('#weight').val()),
                origin: $('#origin').val(),
                destination: $('#destination').val(),
                serviceType: $('#service-type').val()
            };
        }

        /**
         * Valider les données du formulaire
         */
        validateFormData(data) {
            return data.weight > 0 && 
                   data.origin && 
                   data.destination && 
                   data.serviceType;
        }

        /**
         * Générer un devis via API
         */
        async generateQuote(formData) {
            try {
                this.showLoading(true);
                this.clearResults();

                const response = await $.ajax({
                    url: this.apiUrl,
                    method: 'POST',
                    data: JSON.stringify(formData),
                    contentType: 'application/json',
                    dataType: 'json'
                });

                if (response.success) {
                    this.displayQuoteResults(response.data, formData);
                } else {
                    this.showError(response.error || 'Erreur lors du calcul du devis');
                }

            } catch (error) {
                console.error('Erreur génération devis:', error);
                this.showError('Erreur serveur lors de la génération du devis');
            } finally {
                this.showLoading(false);
            }
        }

        /**
         * Afficher les résultats du devis
         */
        displayQuoteResults(data, formData) {
            const serviceLabel = this.getServiceLabel(formData.serviceType);
            
            const html = `
                <div class="quote-result card">
                    <div class="card-header bg-primary text-white">
                        <h4 class="mb-0">
                            <i class="fas fa-calculator"></i>
                            Votre Devis
                        </h4>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-8">
                                <h5 class="mb-3">Détails de l'envoi</h5>
                                <table class="table table-borderless">
                                    <tbody>
                                        <tr>
                                            <td><strong>Poids:</strong></td>
                                            <td>${formData.weight} kg</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Origine:</strong></td>
                                            <td>${this.getCountryName(formData.origin)}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Destination:</strong></td>
                                            <td>${this.getCountryName(formData.destination)}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Type de service:</strong></td>
                                            <td>${serviceLabel}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Livraison estimée:</strong></td>
                                            <td>${this.formatDate(data.estimatedDelivery)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            
                            <div class="col-md-4">
                                <div class="price-summary bg-light p-4 rounded">
                                    <h5 class="mb-3">Récapitulatif</h5>
                                    ${this.renderPriceBreakdown(data.breakdown)}
                                    <hr>
                                    <div class="total-price">
                                        <h3 class="text-primary mb-0">
                                            ${data.price} ${data.currency}
                                        </h3>
                                        <small class="text-muted">TTC</small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="mt-4 text-center">
                            <button class="btn btn-success btn-lg" onclick="quoteModule.confirmQuote(${data.quoteId})">
                                <i class="fas fa-check"></i>
                                Confirmer et créer l'envoi
                            </button>
                            <button class="btn btn-outline-secondary btn-lg ml-2" onclick="quoteModule.downloadPDF(${data.quoteId})">
                                <i class="fas fa-file-pdf"></i>
                                Télécharger le devis
                            </button>
                        </div>

                        <div class="mt-3 text-center text-muted">
                            <small>
                                Devis valable 7 jours - Référence: #${data.quoteId}
                            </small>
                        </div>
                    </div>
                </div>
            `;

            this.resultsContainer.html(html).fadeIn();
        }

        /**
         * Afficher la décomposition du prix
         */
        renderPriceBreakdown(breakdown) {
            let html = '<table class="table table-sm">';
            
            if (breakdown.baseCost > 0) {
                html += `
                    <tr>
                        <td>Coût de base</td>
                        <td class="text-right">${breakdown.baseCost} €</td>
                    </tr>
                `;
            }
            
            if (breakdown.zoneSurcharge > 0) {
                html += `
                    <tr>
                        <td>Surcharge zone</td>
                        <td class="text-right">+${breakdown.zoneSurcharge} €</td>
                    </tr>
                `;
            }
            
            if (breakdown.heavyWeightSurcharge > 0) {
                html += `
                    <tr>
                        <td>Surcharge poids lourd</td>
                        <td class="text-right">+${breakdown.heavyWeightSurcharge} €</td>
                    </tr>
                `;
            }
            
            html += '</table>';
            return html;
        }

        /**
         * Calculer une estimation rapide (sans sauvegarder)
         */
        calculateEstimate() {
            const formData = this.getFormData();
            
            if (!this.validateFormData(formData)) {
                return;
            }

            // Calcul simplifié côté client pour feedback immédiat
            const baseRates = {
                'maritime': 2.50,
                'aerien': 8.00,
                'porte_a_porte': 12.00
            };

            const basePrice = formData.weight * baseRates[formData.serviceType];
            const estimatedPrice = Math.round(basePrice * 1.3 * 100) / 100;

            // Afficher estimation rapide
            $('#quick-estimate').html(`
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    Estimation rapide: <strong>~${estimatedPrice} €</strong>
                    <small class="d-block">Cliquez sur "Calculer" pour un devis précis</small>
                </div>
            `).fadeIn();
        }

        /**
         * Confirmer le devis et créer l'envoi
         */
        async confirmQuote(quoteId) {
            if (!confirm('Voulez-vous confirmer ce devis et créer l\'envoi ?')) {
                return;
            }

            try {
                const response = await $.ajax({
                    url: '/api/shipment.php',
                    method: 'POST',
                    data: JSON.stringify({ quoteId: quoteId }),
                    contentType: 'application/json',
                    dataType: 'json'
                });

                if (response.success) {
                    window.location.href = `/tracking.html?tracking=${response.data.trackingNumber}`;
                } else {
                    this.showError('Erreur lors de la création de l\'envoi');
                }
            } catch (error) {
                console.error('Erreur confirmation:', error);
                this.showError('Erreur serveur');
            }
        }

        /**
         * Télécharger le devis en PDF
         */
        downloadPDF(quoteId) {
            window.open(`/api/quote-pdf.php?id=${quoteId}`, '_blank');
        }

        /**
         * Obtenir le label d'un service
         */
        getServiceLabel(serviceType) {
            const labels = {
                'maritime': 'Fret Maritime',
                'aerien': 'Fret Aérien',
                'porte_a_porte': 'Service Porte-à-Porte'
            };
            return labels[serviceType] || serviceType;
        }

        /**
         * Obtenir le nom d'un pays
         */
        getCountryName(countryValue) {
            const country = $(`#origin option[value="${countryValue}"]`).text();
            return country || countryValue;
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
         * Afficher/masquer le chargement
         */
        showLoading(show) {
            this.loadingSpinner.toggle(show);
            this.quoteForm.find('button[type="submit"]').prop('disabled', show);
        }

        /**
         * Effacer les résultats
         */
        clearResults() {
            this.resultsContainer.fadeOut(() => {
                this.resultsContainer.html('');
            });
            $('#quick-estimate').html('');
        }
    }

    /**
     * Instance globale pour accès externe
     */
    window.quoteModule = null;

    /**
     * Initialiser au chargement du DOM
     */
    $(document).ready(function() {
        if ($('#quote-form').length) {
            window.quoteModule = new QuoteModule();
        }
    });

})(jQuery);
