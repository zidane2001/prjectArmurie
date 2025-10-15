/**
 * Calculateur de Devis Colisselect
 * 
 * Gère le formulaire de demande de devis avec calcul en temps réel,
 * validation avancée et interface utilisateur optimisée.
 */

class ColisselectQuoteCalculator {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            apiBaseUrl: '/api',
            realTimeCalculation: true,
            autoSave: true,
            currency: 'EUR',
            language: 'fr',
            ...options
        };

        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.countries = [];
        this.services = [];

        this.init();
    }

    /**
     * Initialise le calculateur
     */
    async init() {
        await this.loadConfiguration();
        this.createHTML();
        this.bindEvents();
        this.loadSavedData();
    }

    /**
     * Charge la configuration (pays, services, etc.)
     */
    async loadConfiguration() {
        try {
            const [countriesResponse, servicesResponse] = await Promise.all([
                fetch(`${this.options.apiBaseUrl}/config/countries`),
                fetch(`${this.options.apiBaseUrl}/config/services`)
            ]);

            this.countries = await countriesResponse.json();
            this.services = await servicesResponse.json();
        } catch (error) {
            console.error('Erreur chargement configuration:', error);
            // Fallback avec données par défaut
            this.countries = this.getDefaultCountries();
            this.services = this.getDefaultServices();
        }
    }

    /**
     * Crée la structure HTML du formulaire
     */
    createHTML() {
        this.container.innerHTML = `
            <div class="quote-calculator">
                <div class="calculator-header">
                    <h2>Calculateur de Devis</h2>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(this.currentStep / this.totalSteps) * 100}%"></div>
                    </div>
                    <div class="step-indicator">
                        Étape ${this.currentStep} sur ${this.totalSteps}
                    </div>
                </div>

                <form id="quoteForm" class="quote-form">
                    <!-- Étape 1: Origine et Destination -->
                    <div class="form-step" id="step1" style="display: block;">
                        <h3>Origine et Destination</h3>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="originCountry">Pays d'origine *</label>
                                <select id="originCountry" name="origin_country" required>
                                    <option value="">Sélectionnez un pays</option>
                                    ${this.generateCountryOptions()}
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="originCity">Ville d'origine</label>
                                <input type="text" id="originCity" name="origin_city" 
                                       placeholder="Ex: Paris">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="destinationCountry">Pays de destination *</label>
                                <select id="destinationCountry" name="destination_country" required>
                                    <option value="">Sélectionnez un pays</option>
                                    ${this.generateCountryOptions()}
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="destinationCity">Ville de destination</label>
                                <input type="text" id="destinationCity" name="destination_city" 
                                       placeholder="Ex: Londres">
                            </div>
                        </div>
                    </div>

                    <!-- Étape 2: Dimensions et Poids -->
                    <div class="form-step" id="step2" style="display: none;">
                        <h3>Dimensions et Poids</h3>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="weight">Poids (kg) *</label>
                                <input type="number" id="weight" name="weight" 
                                       min="0.1" max="1000" step="0.1" required
                                       placeholder="Ex: 2.5">
                            </div>
                        </div>

                        <div class="dimensions-group">
                            <h4>Dimensions (cm)</h4>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="length">Longueur *</label>
                                    <input type="number" id="length" name="length" 
                                           min="1" max="300" required
                                           placeholder="Ex: 30">
                                </div>
                                <div class="form-group">
                                    <label for="width">Largeur *</label>
                                    <input type="number" id="width" name="width" 
                                           min="1" max="300" required
                                           placeholder="Ex: 20">
                                </div>
                                <div class="form-group">
                                    <label for="height">Hauteur *</label>
                                    <input type="number" id="height" name="height" 
                                           min="1" max="300" required
                                           placeholder="Ex: 10">
                                </div>
                            </div>
                            <div class="volume-display">
                                Volume: <span id="volumeDisplay">0 cm³</span>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="declaredValue">Valeur déclarée (€)</label>
                            <input type="number" id="declaredValue" name="declared_value" 
                                   min="0" step="0.01"
                                   placeholder="Ex: 100.00">
                            <small>Pour l'assurance et les formalités douanières</small>
                        </div>
                    </div>

                    <!-- Étape 3: Type de Service -->
                    <div class="form-step" id="step3" style="display: none;">
                        <h3>Type de Service</h3>
                        
                        <div class="service-options">
                            ${this.generateServiceOptions()}
                        </div>

                        <div class="additional-options">
                            <h4>Options supplémentaires</h4>
                            <div class="checkbox-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="insurance" id="insurance">
                                    <span class="checkmark"></span>
                                    Assurance supplémentaire
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" name="signature_required" id="signatureRequired">
                                    <span class="checkmark"></span>
                                    Signature requise à la livraison
                                </label>
                                <label class="checkbox-label">
                                    <input type="checkbox" name="saturday_delivery" id="saturdayDelivery">
                                    <span class="checkmark"></span>
                                    Livraison le samedi
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- Étape 4: Informations Contact -->
                    <div class="form-step" id="step4" style="display: none;">
                        <h3>Vos Informations</h3>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="customerName">Nom complet</label>
                                <input type="text" id="customerName" name="customer_name" 
                                       placeholder="Ex: Jean Dupont">
                            </div>
                            <div class="form-group">
                                <label for="customerEmail">Email *</label>
                                <input type="email" id="customerEmail" name="customer_email" required
                                       placeholder="Ex: jean.dupont@email.com">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="customerPhone">Téléphone</label>
                                <input type="tel" id="customerPhone" name="customer_phone" 
                                       placeholder="Ex: +33 1 23 45 67 89">
                            </div>
                            <div class="form-group">
                                <label for="customerCompany">Entreprise</label>
                                <input type="text" id="customerCompany" name="customer_company" 
                                       placeholder="Ex: Mon Entreprise SARL">
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="additionalNotes">Notes supplémentaires</label>
                            <textarea id="additionalNotes" name="additional_notes" rows="3"
                                      placeholder="Informations supplémentaires sur votre envoi..."></textarea>
                        </div>
                    </div>

                    <!-- Navigation -->
                    <div class="form-navigation">
                        <button type="button" id="prevBtn" class="nav-btn prev-btn" 
                                style="display: none;">Précédent</button>
                        
                        <div class="calculation-preview" id="calculationPreview" style="display: none;">
                            <div class="price-display">
                                <span class="price-label">Prix estimé:</span>
                                <span class="price-value" id="estimatedPrice">-</span>
                            </div>
                            <button type="button" id="recalculateBtn" class="recalculate-btn">
                                Recalculer
                            </button>
                        </div>
                        
                        <button type="button" id="nextBtn" class="nav-btn next-btn">Suivant</button>
                        <button type="submit" id="submitBtn" class="nav-btn submit-btn" 
                                style="display: none;">Obtenir le Devis</button>
                    </div>
                </form>

                <!-- Résultats -->
                <div class="quote-results" id="quoteResults" style="display: none;">
                    <div class="results-header">
                        <h3>Votre Devis Personnalisé</h3>
                        <div class="quote-id">Devis #<span id="quoteIdDisplay"></span></div>
                    </div>

                    <div class="price-breakdown">
                        <div class="total-price">
                            <span class="price-amount" id="totalPrice"></span>
                            <span class="price-currency" id="priceCurrency"></span>
                        </div>
                        <div class="price-details" id="priceDetails">
                            <!-- Détails du prix générés dynamiquement -->
                        </div>
                    </div>

                    <div class="service-summary">
                        <h4>Résumé du Service</h4>
                        <div class="summary-content" id="serviceSummary">
                            <!-- Résumé généré dynamiquement -->
                        </div>
                    </div>

                    <div class="quote-actions">
                        <button id="downloadQuoteBtn" class="action-btn primary">
                            📄 Télécharger le Devis
                        </button>
                        <button id="convertOrderBtn" class="action-btn secondary">
                            ✅ Confirmer la Commande
                        </button>
                        <button id="newQuoteBtn" class="action-btn tertiary">
                            🔄 Nouveau Devis
                        </button>
                    </div>
                </div>

                <!-- Loader -->
                <div class="loader-overlay" id="loaderOverlay" style="display: none;">
                    <div class="loader">
                        <div class="spinner"></div>
                        <p>Calcul en cours...</p>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Lie les événements
     */
    bindEvents() {
        const form = document.getElementById('quoteForm');
        const nextBtn = document.getElementById('nextBtn');
        const prevBtn = document.getElementById('prevBtn');
        const submitBtn = document.getElementById('submitBtn');

        // Navigation entre étapes
        nextBtn.addEventListener('click', () => this.nextStep());
        prevBtn.addEventListener('click', () => this.prevStep());

        // Soumission du formulaire
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitQuote();
        });

        // Calcul en temps réel
        if (this.options.realTimeCalculation) {
            this.bindRealTimeCalculation();
        }

        // Calcul du volume
        ['length', 'width', 'height'].forEach(field => {
            document.getElementById(field).addEventListener('input', () => {
                this.updateVolumeDisplay();
            });
        });

        // Sauvegarde automatique
        if (this.options.autoSave) {
            form.addEventListener('input', () => {
                this.saveFormData();
            });
        }

        // Actions des résultats
        document.getElementById('newQuoteBtn')?.addEventListener('click', () => {
            this.resetForm();
        });

        document.getElementById('convertOrderBtn')?.addEventListener('click', () => {
            this.convertToOrder();
        });
    }

    /**
     * Lie les événements pour le calcul en temps réel
     */
    bindRealTimeCalculation() {
        const triggerFields = [
            'originCountry', 'destinationCountry', 'weight', 
            'length', 'width', 'height'
        ];

        triggerFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('change', () => {
                    if (this.currentStep >= 3) {
                        this.calculateRealTime();
                    }
                });
            }
        });

        // Calcul lors du changement de service
        document.addEventListener('change', (e) => {
            if (e.target.name === 'service_type') {
                this.calculateRealTime();
            }
        });
    }

    /**
     * Passe à l'étape suivante
     */
    nextStep() {
        if (this.validateCurrentStep()) {
            if (this.currentStep < this.totalSteps) {
                this.showStep(this.currentStep + 1);
            }
        }
    }

    /**
     * Revient à l'étape précédente
     */
    prevStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    /**
     * Affiche une étape spécifique
     */
    showStep(stepNumber) {
        // Masquer toutes les étapes
        document.querySelectorAll('.form-step').forEach(step => {
            step.style.display = 'none';
        });

        // Afficher l'étape courante
        document.getElementById(`step${stepNumber}`).style.display = 'block';

        this.currentStep = stepNumber;
        this.updateNavigation();
        this.updateProgressBar();

        // Calcul automatique à l'étape 3
        if (stepNumber === 3 && this.options.realTimeCalculation) {
            setTimeout(() => this.calculateRealTime(), 500);
        }
    }

    /**
     * Met à jour la navigation
     */
    updateNavigation() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');

        prevBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        
        if (this.currentStep === this.totalSteps) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'block';
        } else {
            nextBtn.style.display = 'block';
            submitBtn.style.display = 'none';
        }
    }

    /**
     * Met à jour la barre de progression
     */
    updateProgressBar() {
        const progressFill = document.querySelector('.progress-fill');
        const stepIndicator = document.querySelector('.step-indicator');
        
        const progress = (this.currentStep / this.totalSteps) * 100;
        progressFill.style.width = `${progress}%`;
        stepIndicator.textContent = `Étape ${this.currentStep} sur ${this.totalSteps}`;
    }

    /**
     * Valide l'étape courante
     */
    validateCurrentStep() {
        const currentStepElement = document.getElementById(`step${this.currentStep}`);
        const requiredFields = currentStepElement.querySelectorAll('[required]');
        
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                this.showFieldError(field, 'Ce champ est requis');
                isValid = false;
            } else {
                this.clearFieldError(field);
            }
        });

        // Validations spécifiques par étape
        switch (this.currentStep) {
            case 1:
                isValid = this.validateStep1() && isValid;
                break;
            case 2:
                isValid = this.validateStep2() && isValid;
                break;
            case 4:
                isValid = this.validateStep4() && isValid;
                break;
        }

        return isValid;
    }

    /**
     * Calcul en temps réel
     */
    async calculateRealTime() {
        try {
            const formData = this.getFormData();
            
            if (!this.hasMinimumDataForCalculation(formData)) {
                return;
            }

            const response = await fetch(`${this.options.apiBaseUrl}/quotes/calculate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const result = await response.json();
                this.displayRealTimePrice(result.data);
            }

        } catch (error) {
            console.error('Erreur calcul temps réel:', error);
        }
    }

    /**
     * Affiche le prix en temps réel
     */
    displayRealTimePrice(priceData) {
        const preview = document.getElementById('calculationPreview');
        const priceElement = document.getElementById('estimatedPrice');
        
        if (priceData && priceData.estimated_price) {
            priceElement.textContent = `${priceData.estimated_price.toFixed(2)} ${priceData.currency}`;
            preview.style.display = 'flex';
        } else {
            preview.style.display = 'none';
        }
    }

    /**
     * Soumet le devis complet
     */
    async submitQuote() {
        if (!this.validateCurrentStep()) {
            return;
        }

        this.showLoader(true);

        try {
            const formData = this.getFormData();
            
            const response = await fetch(`${this.options.apiBaseUrl}/quotes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                this.displayQuoteResults(result.data);
                this.clearSavedData();
            } else {
                this.showError(result.error || 'Erreur lors de la création du devis');
            }

        } catch (error) {
            console.error('Erreur soumission devis:', error);
            this.showError('Erreur de connexion. Veuillez réessayer.');
        } finally {
            this.showLoader(false);
        }
    }

    /**
     * Affiche les résultats du devis
     */
    displayQuoteResults(quoteData) {
        document.getElementById('quoteForm').style.display = 'none';
        document.getElementById('quoteResults').style.display = 'block';

        // ID du devis
        document.getElementById('quoteIdDisplay').textContent = quoteData.quote_id;

        // Prix total
        document.getElementById('totalPrice').textContent = quoteData.price;
        document.getElementById('priceCurrency').textContent = quoteData.currency;

        // Détails du prix
        if (quoteData.breakdown) {
            this.displayPriceBreakdown(quoteData.breakdown);
        }

        // Résumé du service
        this.displayServiceSummary(quoteData);
    }

    /**
     * Génère les options de pays
     */
    generateCountryOptions() {
        return this.countries.map(country => 
            `<option value="${country.code}">${country.name}</option>`
        ).join('');
    }

    /**
     * Génère les options de service
     */
    generateServiceOptions() {
        return this.services.map(service => `
            <div class="service-option">
                <input type="radio" id="service_${service.code}" 
                       name="service_type" value="${service.code}">
                <label for="service_${service.code}" class="service-label">
                    <div class="service-header">
                        <span class="service-name">${service.name}</span>
                        <span class="service-price">À partir de ${service.base_price}€</span>
                    </div>
                    <div class="service-description">${service.description}</div>
                    <div class="service-features">
                        ${service.features.map(feature => `<span class="feature">✓ ${feature}</span>`).join('')}
                    </div>
                </label>
            </div>
        `).join('');
    }

    /**
     * Met à jour l'affichage du volume
     */
    updateVolumeDisplay() {
        const length = parseFloat(document.getElementById('length').value) || 0;
        const width = parseFloat(document.getElementById('width').value) || 0;
        const height = parseFloat(document.getElementById('height').value) || 0;
        
        const volume = length * width * height;
        document.getElementById('volumeDisplay').textContent = `${volume.toLocaleString()} cm³`;
    }

    /**
     * Récupère les données du formulaire
     */
    getFormData() {
        const form = document.getElementById('quoteForm');
        const formData = new FormData(form);
        const data = {};

        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Grouper les dimensions
        if (data.length && data.width && data.height) {
            data.dimensions = {
                length: parseFloat(data.length),
                width: parseFloat(data.width),
                height: parseFloat(data.height)
            };
        }

        // Conversion des types
        if (data.weight) data.weight = parseFloat(data.weight);
        if (data.declared_value) data.declared_value = parseFloat(data.declared_value);

        return data;
    }

    /**
     * Sauvegarde les données du formulaire
     */
    saveFormData() {
        if (this.options.autoSave) {
            const data = this.getFormData();
            localStorage.setItem('colisselect_quote_draft', JSON.stringify(data));
        }
    }

    /**
     * Charge les données sauvegardées
     */
    loadSavedData() {
        if (this.options.autoSave) {
            const saved = localStorage.getItem('colisselect_quote_draft');
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    this.populateForm(data);
                } catch (error) {
                    console.error('Erreur chargement données sauvegardées:', error);
                }
            }
        }
    }

    /**
     * Remplit le formulaire avec des données
     */
    populateForm(data) {
        Object.keys(data).forEach(key => {
            const field = document.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox') {
                    field.checked = !!data[key];
                } else if (field.type === 'radio') {
                    const radio = document.querySelector(`[name="${key}"][value="${data[key]}"]`);
                    if (radio) radio.checked = true;
                } else {
                    field.value = data[key];
                }
            }
        });

        // Dimensions spéciales
        if (data.dimensions) {
            document.getElementById('length').value = data.dimensions.length || '';
            document.getElementById('width').value = data.dimensions.width || '';
            document.getElementById('height').value = data.dimensions.height || '';
            this.updateVolumeDisplay();
        }
    }

    /**
     * Réinitialise le formulaire
     */
    resetForm() {
        document.getElementById('quoteForm').reset();
        document.getElementById('quoteForm').style.display = 'block';
        document.getElementById('quoteResults').style.display = 'none';
        this.showStep(1);
        this.clearSavedData();
    }

    /**
     * Efface les données sauvegardées
     */
    clearSavedData() {
        localStorage.removeItem('colisselect_quote_draft');
    }

    /**
     * Affiche/masque le loader
     */
    showLoader(show) {
        document.getElementById('loaderOverlay').style.display = show ? 'flex' : 'none';
    }

    /**
     * Affiche une erreur
     */
    showError(message) {
        // Implémentation simple d'affichage d'erreur
        alert(message); // À remplacer par une notification plus élégante
    }

    /**
     * Affiche une erreur de champ
     */
    showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    /**
     * Efface l'erreur d'un champ
     */
    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    /**
     * Données par défaut
     */
    getDefaultCountries() {
        return [
            { code: 'FR', name: 'France' },
            { code: 'DE', name: 'Allemagne' },
            { code: 'GB', name: 'Royaume-Uni' },
            { code: 'ES', name: 'Espagne' },
            { code: 'IT', name: 'Italie' }
        ];
    }

    getDefaultServices() {
        return [
            {
                code: 'standard',
                name: 'Standard',
                description: 'Livraison économique en 5-7 jours ouvrés',
                base_price: 15,
                features: ['Suivi en ligne', 'Assurance de base']
            },
            {
                code: 'express',
                name: 'Express',
                description: 'Livraison rapide en 2-3 jours ouvrés',
                base_price: 25,
                features: ['Suivi en temps réel', 'Assurance renforcée', 'Priorité de traitement']
            }
        ];
    }

    /**
     * Vérifie si les données minimales sont présentes pour le calcul
     */
    hasMinimumDataForCalculation(data) {
        return data.origin_country && 
               data.destination_country && 
               data.weight && 
               data.length && 
               data.width && 
               data.height &&
               data.service_type;
    }

    /**
     * Validations spécifiques par étape
     */
    validateStep1() {
        // Validation origine ≠ destination
        const origin = document.getElementById('originCountry').value;
        const destination = document.getElementById('destinationCountry').value;
        
        if (origin && destination && origin === destination) {
            this.showError('L\'origine et la destination ne peuvent pas être identiques');
            return false;
        }
        return true;
    }

    validateStep2() {
        const weight = parseFloat(document.getElementById('weight').value);
        const length = parseFloat(document.getElementById('length').value);
        const width = parseFloat(document.getElementById('width').value);
        const height = parseFloat(document.getElementById('height').value);

        // Validation poids
        if (weight > 1000) {
            this.showFieldError(document.getElementById('weight'), 'Le poids ne peut pas dépasser 1000 kg');
            return false;
        }

        // Validation dimensions
        const maxDimension = 300;
        if (length > maxDimension || width > maxDimension || height > maxDimension) {
            this.showError('Aucune dimension ne peut dépasser 300 cm');
            return false;
        }

        return true;
    }

    validateStep4() {
        const email = document.getElementById('customerEmail').value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(email)) {
            this.showFieldError(document.getElementById('customerEmail'), 'Format d\'email invalide');
            return false;
        }

        return true;
    }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', () => {
    const calculatorContainer = document.getElementById('colisselect-quote-calculator');
    if (calculatorContainer) {
        window.colisselectQuoteCalculator = new ColisselectQuoteCalculator('colisselect-quote-calculator');
    }
});