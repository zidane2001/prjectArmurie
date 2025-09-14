import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectTo = searchParams.get('redirect') || '/';
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    birthdate: '',
    agreeTerms: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {
      name,
      value,
      type,
      checked
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    // Email validation
    if (!formData.email) {
      newErrors.email = "L'email est requis";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Format d'email invalide";
    }
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    // Additional validations for registration
    if (!isLogin) {
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      }
      if (!formData.firstName) {
        newErrors.firstName = 'Le prénom est requis';
      }
      if (!formData.lastName) {
        newErrors.lastName = 'Le nom est requis';
      }
      if (!formData.birthdate) {
        newErrors.birthdate = 'La date de naissance est requise';
      } else {
        // Check if user is at least 18 years old
        const birthDate = new Date(formData.birthdate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || m === 0 && today.getDate() < birthDate.getDate()) {
          age--;
        }
        if (age < 18) {
          newErrors.birthdate = 'Vous devez avoir au moins 18 ans';
        }
      }
      if (!formData.agreeTerms) {
        newErrors.agreeTerms = 'Vous devez accepter les conditions générales';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // In a real app, this would handle authentication with a backend
      console.log('Form submitted:', formData);
      // Simulate successful login/registration
      navigate(redirectTo === 'commande' ? '/commande' : '/');
    }
  };
  return <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden md:max-w-lg">
        <div className="md:flex">
          <div className="w-full p-6">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {isLogin ? 'Connexion à votre compte' : 'Créer un compte'}
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {isLogin ? 'Connectez-vous pour accéder à votre compte' : 'Créez un compte pour finaliser votre commande'}
              </p>
            </div>
            <div className="flex border-b border-gray-200 mb-6">
              <button className={`w-1/2 py-2 text-center ${isLogin ? 'text-blue-600 border-b-2 border-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setIsLogin(true)}>
                Connexion
              </button>
              <button className={`w-1/2 py-2 text-center ${!isLogin ? 'text-blue-600 border-b-2 border-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setIsLogin(false)}>
                Inscription
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.email ? 'border-red-300' : ''}`} />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Mot de passe
                  </label>
                  <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.password ? 'border-red-300' : ''}`} />
                  {errors.password && <p className="mt-1 text-sm text-red-600">
                      {errors.password}
                    </p>}
                </div>
                {!isLogin && <>
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                        Confirmer le mot de passe
                      </label>
                      <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.confirmPassword ? 'border-red-300' : ''}`} />
                      {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">
                          {errors.confirmPassword}
                        </p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                          Prénom
                        </label>
                        <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.firstName ? 'border-red-300' : ''}`} />
                        {errors.firstName && <p className="mt-1 text-sm text-red-600">
                            {errors.firstName}
                          </p>}
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                          Nom
                        </label>
                        <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.lastName ? 'border-red-300' : ''}`} />
                        {errors.lastName && <p className="mt-1 text-sm text-red-600">
                            {errors.lastName}
                          </p>}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700">
                        Date de naissance
                      </label>
                      <input type="date" id="birthdate" name="birthdate" value={formData.birthdate} onChange={handleChange} className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${errors.birthdate ? 'border-red-300' : ''}`} />
                      {errors.birthdate && <p className="mt-1 text-sm text-red-600">
                          {errors.birthdate}
                        </p>}
                    </div>
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input id="agreeTerms" name="agreeTerms" type="checkbox" checked={formData.agreeTerms} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="agreeTerms" className="text-gray-600">
                          J'accepte les{' '}
                          <a href="/cgv" className="text-blue-600 hover:underline">
                            conditions générales
                          </a>{' '}
                          et la{' '}
                          <a href="/confidentialite" className="text-blue-600 hover:underline">
                            politique de confidentialité
                          </a>
                        </label>
                        {errors.agreeTerms && <p className="mt-1 text-sm text-red-600">
                            {errors.agreeTerms}
                          </p>}
                      </div>
                    </div>
                  </>}
                <div>
                  <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    {isLogin ? 'Se connecter' : 'Créer un compte'}
                  </button>
                </div>
              </div>
            </form>
            {isLogin && <div className="mt-4 text-center">
                <a href="#" className="text-sm text-blue-600 hover:underline">
                  Mot de passe oublié ?
                </a>
              </div>}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">
                    {isLogin ? 'Nouveau client ?' : 'Déjà client ?'}
                  </span>
                </div>
              </div>
              <div className="mt-6">
                <button type="button" className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" onClick={() => setIsLogin(!isLogin)}>
                  {isLogin ? 'Créer un compte' : 'Se connecter'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default AuthPage;