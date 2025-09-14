import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckIcon, ChevronRightIcon, AlertCircleIcon, UploadIcon } from 'lucide-react';
const CheckoutFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Shipping address
    firstName: 'Jean',
    lastName: 'Dupont',
    address: '123 Rue de Paris',
    city: 'Lyon',
    postalCode: '69000',
    country: 'France',
    phone: '0612345678',
    // Document uploads
    idCard: null,
    permitOrLicense: null,
    proofOfAddress: null,
    // Shipping method
    shippingMethod: 'standard',
    // Terms acceptance
    acceptLegalTerms: false,
    acceptAgeVerification: false,
    // Payment
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });
  // Mock cart data
  const cartItems = [{
    id: 1,
    name: 'Glock 17 Gen5',
    category: 'Armes de poing',
    price: 699,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }, {
    id: 5,
    name: 'Munitions Winchester 9mm',
    category: 'Munitions',
    price: 19.99,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }];
  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 15; // Example shipping cost
  const total = subtotal + shipping;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const {
      name,
      value,
      type
    } = e.target as HTMLInputElement;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, documentType: string) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({
        ...prev,
        [documentType]: e.target.files ? e.target.files[0] : null
      }));
    }
  };
  const handleNextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 6));
  };
  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would handle payment processing
    // and redirect to order confirmation
    window.location.href = '/confirmation';
  };
  // Step titles for the progress bar
  const steps = [{
    id: 1,
    name: 'Panier'
  }, {
    id: 2,
    name: 'Adresse'
  }, {
    id: 3,
    name: 'Documents'
  }, {
    id: 4,
    name: 'Livraison'
  }, {
    id: 5,
    name: 'Conditions'
  }, {
    id: 6,
    name: 'Paiement'
  }];
  return <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 pt-8 pb-24 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Finaliser votre commande
        </h1>
        {/* Progress bar */}
        <nav aria-label="Progress" className="mb-10">
          <ol className="flex items-center">
            {steps.map((step, stepIdx) => <li key={step.id} className={`relative ${stepIdx === steps.length - 1 ? '' : 'pr-8 sm:pr-20'} ${stepIdx === 0 ? '' : ''}`}>
                <div className="flex items-center">
                  <div className={`relative flex h-8 w-8 items-center justify-center rounded-full ${step.id < currentStep ? 'bg-blue-600' : step.id === currentStep ? 'bg-blue-200 border-2 border-blue-600' : 'bg-gray-200'}`}>
                    {step.id < currentStep ? <CheckIcon className="h-5 w-5 text-white" /> : <span className={`text-sm font-semibold ${step.id === currentStep ? 'text-blue-600' : 'text-gray-500'}`}>
                        {step.id}
                      </span>}
                  </div>
                  <span className="hidden sm:block ml-2 text-sm font-medium text-gray-500">
                    {step.name}
                  </span>
                </div>
                {stepIdx !== steps.length - 1 && <div className={`absolute top-4 left-0 w-full h-0.5 ${step.id < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} style={{
              left: '2rem'
            }}></div>}
              </li>)}
          </ol>
        </nav>
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
          {/* Main content area */}
          <div className="lg:col-span-7">
            <div className="bg-white shadow overflow-hidden rounded-md">
              {/* Step 1: Cart Summary */}
              {currentStep === 1 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Récapitulatif du panier
                  </h2>
                  <div className="space-y-4">
                    {cartItems.map(item => <div key={item.id} className="flex py-4 border-b border-gray-200 last:border-0">
                        <div className="flex-shrink-0 w-16 h-16 overflow-hidden rounded-md border border-gray-200">
                          <img src={item.image} alt={item.name} className="w-full h-full object-center object-cover" />
                        </div>
                        <div className="ml-4 flex-1 flex flex-col">
                          <div>
                            <div className="flex justify-between text-base font-medium text-gray-900">
                              <h3>{item.name}</h3>
                              <p className="ml-4">
                                {(item.price * item.quantity).toFixed(2)} €
                              </p>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                              {item.category}
                            </p>
                          </div>
                          <div className="flex-1 flex items-end justify-between text-sm">
                            <p className="text-gray-500">Qté {item.quantity}</p>
                          </div>
                        </div>
                      </div>)}
                  </div>
                </div>}
              {/* Step 2: Shipping Address */}
              {currentStep === 2 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Adresse de livraison
                  </h2>
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                        Prénom
                      </label>
                      <input type="text" name="firstName" id="firstName" value={formData.firstName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                        Nom
                      </label>
                      <input type="text" name="lastName" id="lastName" value={formData.lastName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="col-span-6">
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                        Adresse
                      </label>
                      <input type="text" name="address" id="address" value={formData.address} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                        Ville
                      </label>
                      <input type="text" name="city" id="city" value={formData.city} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">
                        Code postal
                      </label>
                      <input type="text" name="postalCode" id="postalCode" value={formData.postalCode} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="col-span-6">
                      <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                        Pays
                      </label>
                      <select id="country" name="country" value={formData.country} onChange={handleChange} className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        <option value="France">France</option>
                        <option value="Belgium">Belgique</option>
                        <option value="Switzerland">Suisse</option>
                      </select>
                    </div>
                    <div className="col-span-6">
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                        Téléphone
                      </label>
                      <input type="text" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                  </div>
                </div>}
              {/* Step 3: Document Upload */}
              {currentStep === 3 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-2">
                    Documents requis
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    Pour finaliser votre commande, veuillez télécharger les
                    documents suivants:
                  </p>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Pièce d'identité (carte d'identité ou passeport)
                      </label>
                      <div className="mt-1 flex items-center">
                        <label htmlFor="idCard" className={`flex items-center justify-center w-full px-6 py-4 border-2 border-dashed rounded-md cursor-pointer ${formData.idCard ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'}`}>
                          {formData.idCard ? <div className="flex items-center">
                              <CheckIcon size={20} className="text-green-500 mr-2" />
                              <span className="text-sm text-green-700">
                                Document téléchargé:{' '}
                                {(formData.idCard as File).name}
                              </span>
                            </div> : <div className="flex items-center">
                              <UploadIcon size={20} className="text-gray-400 mr-2" />
                              <span className="text-sm text-gray-600">
                                Télécharger le document
                              </span>
                            </div>}
                          <input id="idCard" name="idCard" type="file" className="sr-only" onChange={e => handleFileChange(e, 'idCard')} />
                        </label>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Formats acceptés: JPG, PNG ou PDF. Taille maximale: 5MB.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Permis de chasse ou licence de tir sportif
                      </label>
                      <div className="mt-1 flex items-center">
                        <label htmlFor="permitOrLicense" className={`flex items-center justify-center w-full px-6 py-4 border-2 border-dashed rounded-md cursor-pointer ${formData.permitOrLicense ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'}`}>
                          {formData.permitOrLicense ? <div className="flex items-center">
                              <CheckIcon size={20} className="text-green-500 mr-2" />
                              <span className="text-sm text-green-700">
                                Document téléchargé:{' '}
                                {(formData.permitOrLicense as File).name}
                              </span>
                            </div> : <div className="flex items-center">
                              <UploadIcon size={20} className="text-gray-400 mr-2" />
                              <span className="text-sm text-gray-600">
                                Télécharger le document
                              </span>
                            </div>}
                          <input id="permitOrLicense" name="permitOrLicense" type="file" className="sr-only" onChange={e => handleFileChange(e, 'permitOrLicense')} />
                        </label>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Formats acceptés: JPG, PNG ou PDF. Taille maximale: 5MB.
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Justificatif de domicile (moins de 3 mois)
                      </label>
                      <div className="mt-1 flex items-center">
                        <label htmlFor="proofOfAddress" className={`flex items-center justify-center w-full px-6 py-4 border-2 border-dashed rounded-md cursor-pointer ${formData.proofOfAddress ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'}`}>
                          {formData.proofOfAddress ? <div className="flex items-center">
                              <CheckIcon size={20} className="text-green-500 mr-2" />
                              <span className="text-sm text-green-700">
                                Document téléchargé:{' '}
                                {(formData.proofOfAddress as File).name}
                              </span>
                            </div> : <div className="flex items-center">
                              <UploadIcon size={20} className="text-gray-400 mr-2" />
                              <span className="text-sm text-gray-600">
                                Télécharger le document
                              </span>
                            </div>}
                          <input id="proofOfAddress" name="proofOfAddress" type="file" className="sr-only" onChange={e => handleFileChange(e, 'proofOfAddress')} />
                        </label>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Formats acceptés: JPG, PNG ou PDF. Taille maximale: 5MB.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 bg-amber-50 border border-amber-200 rounded-md p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <AlertCircleIcon className="h-5 w-5 text-amber-400" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-amber-800">
                          Information importante
                        </h3>
                        <div className="mt-2 text-sm text-amber-700">
                          <p>
                            Ces documents sont requis par la législation
                            française pour l'achat d'armes et de certaines
                            munitions. Ils seront vérifiés par notre équipe
                            avant l'expédition de votre commande.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>}
              {/* Step 4: Shipping Method */}
              {currentStep === 4 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Méthode de livraison
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    Conformément à la législation, les armes et munitions sont
                    livrées par des transporteurs spécialisés.
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input id="shipping-standard" name="shippingMethod" type="radio" value="standard" checked={formData.shippingMethod === 'standard'} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                      <label htmlFor="shipping-standard" className="ml-3 block">
                        <span className="text-sm font-medium text-gray-900">
                          Livraison standard
                        </span>
                        <span className="block text-sm text-gray-500">
                          Livraison sous 5-7 jours ouvrés - 15,00 €
                        </span>
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input id="shipping-express" name="shippingMethod" type="radio" value="express" checked={formData.shippingMethod === 'express'} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                      <label htmlFor="shipping-express" className="ml-3 block">
                        <span className="text-sm font-medium text-gray-900">
                          Livraison express
                        </span>
                        <span className="block text-sm text-gray-500">
                          Livraison sous 2-3 jours ouvrés - 25,00 €
                        </span>
                      </label>
                    </div>
                  </div>
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <AlertCircleIcon className="h-5 w-5 text-blue-400" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-blue-700">
                          La livraison se fait uniquement à l'adresse déclarée
                          sur vos documents officiels. Une pièce d'identité sera
                          demandée à la livraison.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>}
              {/* Step 5: Legal Terms */}
              {currentStep === 5 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Conditions légales
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    Veuillez lire attentivement et accepter les conditions
                    suivantes pour continuer.
                  </p>
                  <div className="space-y-6">
                    <div className="bg-gray-50 p-4 rounded-md border border-gray-200 h-48 overflow-y-auto">
                      <h3 className="text-sm font-medium text-gray-900 mb-2">
                        Conditions générales de vente
                      </h3>
                      <p className="text-xs text-gray-600">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                        Nullam in dui mauris. Vivamus hendrerit arcu sed erat
                        molestie vehicula. Sed auctor neque eu tellus rhoncus ut
                        eleifend nibh porttitor. Ut in nulla enim. Phasellus
                        molestie magna non est bibendum non venenatis nisl
                        tempor. Suspendisse dictum feugiat nisl ut dapibus.
                        Mauris iaculis porttitor posuere. Praesent id metus
                        massa, ut blandit odio.
                        {/* Additional text would go here */}
                      </p>
                    </div>
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input id="acceptLegalTerms" name="acceptLegalTerms" type="checkbox" checked={formData.acceptLegalTerms} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="acceptLegalTerms" className="font-medium text-gray-700">
                          J'accepte les conditions générales de vente
                        </label>
                        <p className="text-gray-500">
                          En cochant cette case, je reconnais avoir lu et
                          compris les conditions générales de vente.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input id="acceptAgeVerification" name="acceptAgeVerification" type="checkbox" checked={formData.acceptAgeVerification} onChange={handleChange} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="acceptAgeVerification" className="font-medium text-gray-700">
                          Je certifie être majeur et légalement autorisé à
                          acheter ce produit
                        </label>
                        <p className="text-gray-500">
                          J'atteste sur l'honneur être âgé d'au moins 18 ans et
                          disposer des autorisations légales nécessaires pour
                          l'acquisition des produits de cette commande.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>}
              {/* Step 6: Payment */}
              {currentStep === 6 && <div className="p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">
                    Paiement sécurisé
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    Toutes les transactions sont sécurisées et cryptées.
                  </p>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700">
                        Numéro de carte
                      </label>
                      <input type="text" name="cardNumber" id="cardNumber" placeholder="1234 5678 9012 3456" value={formData.cardNumber} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label htmlFor="cardName" className="block text-sm font-medium text-gray-700">
                        Nom sur la carte
                      </label>
                      <input type="text" name="cardName" id="cardName" placeholder="Jean Dupont" value={formData.cardName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700">
                          Date d'expiration
                        </label>
                        <input type="text" name="expiryDate" id="expiryDate" placeholder="MM/AA" value={formData.expiryDate} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label htmlFor="cvv" className="block text-sm font-medium text-gray-700">
                          CVV
                        </label>
                        <input type="text" name="cvv" id="cvv" placeholder="123" value={formData.cvv} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-8">
                    <button type="button" onClick={handleSubmit} className="w-full bg-blue-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                      Payer {total.toFixed(2)} €
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-center">
                    <img src="https://www.svgrepo.com/show/361451/lock-closed.svg" alt="Secure" className="h-4 w-4 mr-2" />
                    <p className="text-xs text-gray-500">
                      Paiement sécurisé avec cryptage SSL 256-bit
                    </p>
                  </div>
                </div>}
            </div>
            {/* Navigation buttons */}
            <div className="mt-6 flex items-center justify-between">
              <button type="button" onClick={handlePrevStep} disabled={currentStep === 1} className={`flex items-center py-2 px-4 border border-gray-300 rounded-md text-sm font-medium ${currentStep === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'}`}>
                Précédent
              </button>
              {currentStep < 6 && <button type="button" onClick={handleNextStep} className="flex items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  Suivant
                  <ChevronRightIcon size={16} className="ml-1" />
                </button>}
            </div>
          </div>
          {/* Order summary sidebar */}
          <div className="mt-10 lg:mt-0 lg:col-span-5">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="p-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Récapitulatif de la commande
                </h2>
                <dl className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <dt className="text-sm text-gray-600">Sous-total</dt>
                    <dd className="text-sm font-medium text-gray-900">
                      {subtotal.toFixed(2)} €
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-sm text-gray-600">
                      Frais de livraison
                    </dt>
                    <dd className="text-sm font-medium text-gray-900">
                      {shipping.toFixed(2)} €
                    </dd>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                    <dt className="text-base font-medium text-gray-900">
                      Total
                    </dt>
                    <dd className="text-base font-medium text-gray-900">
                      {total.toFixed(2)} €
                    </dd>
                  </div>
                </dl>
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-900">
                    Articles ({cartItems.length})
                  </h3>
                  <ul className="mt-2 divide-y divide-gray-200">
                    {cartItems.map(item => <li key={item.id} className="flex items-center py-4">
                        <div className="flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border border-gray-200">
                          <img src={item.image} alt={item.name} className="w-full h-full object-center object-cover" />
                        </div>
                        <div className="ml-4 flex-1">
                          <h4 className="text-sm font-medium text-gray-900">
                            {item.name}
                          </h4>
                          <p className="mt-1 text-sm text-gray-500">
                            Qté {item.quantity}
                          </p>
                        </div>
                        <p className="ml-4 text-sm font-medium text-gray-900">
                          {(item.price * item.quantity).toFixed(2)} €
                        </p>
                      </li>)}
                  </ul>
                </div>
                {/* Current step indicator */}
                <div className="mt-6 bg-gray-50 p-4 rounded-md">
                  <h3 className="text-sm font-medium text-gray-900">
                    Étape actuelle
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {steps.find(step => step.id === currentStep)?.name}
                  </p>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{
                    width: `${currentStep / steps.length * 100}%`
                  }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default CheckoutFlow;