import React, { useState, Component } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import { UserIcon, ShoppingBagIcon, MapPinIcon, FileTextIcon, CreditCardIcon, LogOutIcon, ChevronRightIcon, ClockIcon, CheckCircleIcon, XIcon } from 'lucide-react';
// Account Dashboard Component
const Dashboard = () => {
  // Mock data
  const user = {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    phone: '06 12 34 56 78'
  };
  const recentOrders = [{
    id: 'CMD-12345678',
    date: '15/06/2023',
    total: 738.98,
    status: 'En attente de validation',
    statusColor: 'amber'
  }, {
    id: 'CMD-12345677',
    date: '02/05/2023',
    total: 249.99,
    status: 'Livré',
    statusColor: 'green'
  }];
  const documentStatus = {
    idCard: {
      status: 'Validé',
      validUntil: '15/06/2024',
      statusColor: 'green'
    },
    permitOrLicense: {
      status: 'Validé',
      validUntil: '10/03/2025',
      statusColor: 'green'
    },
    proofOfAddress: {
      status: 'À renouveler',
      validUntil: '15/06/2023',
      statusColor: 'red'
    }
  };
  return <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tableau de bord</h1>
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Informations personnelles
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Nom complet</p>
            <p className="font-medium">
              {user.firstName} {user.lastName}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Téléphone</p>
            <p className="font-medium">{user.phone}</p>
          </div>
        </div>
        <div className="mt-4">
          <Link to="/mon-compte/profil" className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
            Modifier mes informations
            <ChevronRightIcon size={16} className="ml-1" />
          </Link>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Commandes récentes
        </h2>
        {recentOrders.length > 0 ? <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Commande
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentOrders.map(order => <tr key={order.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.total.toFixed(2)} €
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${order.statusColor}-100 text-${order.statusColor}-800`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link to={`/mon-compte/commandes/${order.id}`} className="text-blue-600 hover:text-blue-900">
                        Détails
                      </Link>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div> : <p className="text-gray-500">
            Vous n'avez pas encore passé de commande.
          </p>}
        <div className="mt-4">
          <Link to="/mon-compte/commandes" className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
            Voir toutes mes commandes
            <ChevronRightIcon size={16} className="ml-1" />
          </Link>
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Statut des documents
        </h2>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Pièce d'identité
              </h3>
              <p className="text-sm text-gray-500">
                Valide jusqu'au {documentStatus.idCard.validUntil}
              </p>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${documentStatus.idCard.statusColor}-100 text-${documentStatus.idCard.statusColor}-800`}>
              {documentStatus.idCard.status}
            </span>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Permis de chasse / Licence de tir
              </h3>
              <p className="text-sm text-gray-500">
                Valide jusqu'au {documentStatus.permitOrLicense.validUntil}
              </p>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${documentStatus.permitOrLicense.statusColor}-100 text-${documentStatus.permitOrLicense.statusColor}-800`}>
              {documentStatus.permitOrLicense.status}
            </span>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Justificatif de domicile
              </h3>
              <p className="text-sm text-gray-500">
                Valide jusqu'au {documentStatus.proofOfAddress.validUntil}
              </p>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${documentStatus.proofOfAddress.statusColor}-100 text-${documentStatus.proofOfAddress.statusColor}-800`}>
              {documentStatus.proofOfAddress.status}
            </span>
          </div>
        </div>
        <div className="mt-4">
          <Link to="/mon-compte/documents" className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
            Gérer mes documents
            <ChevronRightIcon size={16} className="ml-1" />
          </Link>
        </div>
      </div>
    </div>;
};
// Orders Component
const Orders = () => {
  // Mock orders data
  const orders = [{
    id: 'CMD-12345678',
    date: '15/06/2023',
    total: 738.98,
    status: 'En attente de validation',
    statusColor: 'amber',
    items: [{
      name: 'Glock 17 Gen5',
      quantity: 1,
      price: 699
    }, {
      name: 'Munitions Winchester 9mm',
      quantity: 2,
      price: 19.99
    }]
  }, {
    id: 'CMD-12345677',
    date: '02/05/2023',
    total: 249.99,
    status: 'Livré',
    statusColor: 'green',
    items: [{
      name: 'Lunette de visée Leupold VX-5HD',
      quantity: 1,
      price: 249.99
    }]
  }, {
    id: 'CMD-12345676',
    date: '15/03/2023',
    total: 549.0,
    status: 'Livré',
    statusColor: 'green',
    items: [{
      name: 'Remington 870',
      quantity: 1,
      price: 549
    }]
  }];
  return <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mes commandes</h1>
      {orders.length > 0 ? <div className="space-y-6">
          {orders.map(order => <div key={order.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">
                    {order.id}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Commandé le {order.date}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${order.statusColor}-100 text-${order.statusColor}-800`}>
                  {order.status}
                </span>
              </div>
              <div className="px-6 py-4">
                <ul className="divide-y divide-gray-200">
                  {order.items.map((item, index) => <li key={index} className="py-4 flex justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {item.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Qté: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {(item.price * item.quantity).toFixed(2)} €
                      </p>
                    </li>)}
                </ul>
              </div>
              <div className="px-6 py-4 bg-gray-50 flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">Total</p>
                  <p className="text-lg font-bold text-gray-900">
                    {order.total.toFixed(2)} €
                  </p>
                </div>
                <Link to={`/mon-compte/commandes/${order.id}`} className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                  Voir les détails
                </Link>
              </div>
            </div>)}
        </div> : <div className="bg-white shadow rounded-lg p-6 text-center">
          <ShoppingBagIcon size={48} className="mx-auto text-gray-300" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            Aucune commande
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Vous n'avez pas encore passé de commande.
          </p>
          <div className="mt-6">
            <Link to="/catalogue" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
              Parcourir le catalogue
            </Link>
          </div>
        </div>}
    </div>;
};
// Documents Component
const Documents = () => {
  // Mock documents data
  const documents = [{
    type: "Pièce d'identité",
    filename: 'carte-identite.pdf',
    uploadedAt: '15/06/2023',
    status: 'Validé',
    statusColor: 'green',
    validUntil: '15/06/2024'
  }, {
    type: 'Permis de chasse',
    filename: 'permis-chasse.pdf',
    uploadedAt: '10/03/2023',
    status: 'Validé',
    statusColor: 'green',
    validUntil: '10/03/2025'
  }, {
    type: 'Justificatif de domicile',
    filename: 'facture-edf.pdf',
    uploadedAt: '15/06/2022',
    status: 'À renouveler',
    statusColor: 'red',
    validUntil: '15/06/2023'
  }];
  return <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mes documents</h1>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Documents requis
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Ces documents sont nécessaires pour l'achat d'armes et de munitions.
            Veuillez vous assurer qu'ils sont à jour.
          </p>
        </div>
        <div className="divide-y divide-gray-200">
          {documents.map((doc, index) => <div key={index} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-start">
                <FileTextIcon size={24} className="text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {doc.type}
                  </p>
                  <p className="text-xs text-gray-500">
                    Fichier: {doc.filename}
                  </p>
                  <p className="text-xs text-gray-500">
                    Téléchargé le: {doc.uploadedAt}
                  </p>
                  <p className="text-xs text-gray-500">
                    Valide jusqu'au: {doc.validUntil}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${doc.statusColor}-100 text-${doc.statusColor}-800 mr-4`}>
                  {doc.status}
                </span>
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Mettre à jour
                </button>
              </div>
            </div>)}
        </div>
        <div className="px-6 py-4 bg-gray-50">
          <p className="text-sm text-gray-500">
            Pour toute question concernant vos documents, veuillez contacter
            notre service client.
          </p>
        </div>
      </div>
    </div>;
};
// Profile Component
const Profile = () => {
  // Mock user data
  const [userData, setUserData] = useState({
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    phone: '06 12 34 56 78',
    birthdate: '1985-04-15'
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {
      name,
      value
    } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would update the user profile
    alert('Profil mis à jour avec succès');
  };
  return <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mon profil</h1>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Informations personnelles
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Mettez à jour vos informations personnelles.
            </p>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  Prénom
                </label>
                <input type="text" name="firstName" id="firstName" value={userData.firstName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Nom
                </label>
                <input type="text" name="lastName" id="lastName" value={userData.lastName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input type="email" name="email" id="email" value={userData.email} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Téléphone
                </label>
                <input type="tel" name="phone" id="phone" value={userData.phone} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700">
                  Date de naissance
                </label>
                <input type="date" name="birthdate" id="birthdate" value={userData.birthdate} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" readOnly />
                <p className="mt-1 text-xs text-gray-500">
                  La date de naissance ne peut pas être modifiée pour des
                  raisons légales.
                </p>
              </div>
            </div>
          </div>
          <div className="px-6 py-4 bg-gray-50 text-right">
            <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
      <div className="mt-6 bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Modifier le mot de passe
          </h2>
        </div>
        <div className="px-6 py-4">
          <div className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                Mot de passe actuel
              </label>
              <input type="password" name="currentPassword" id="currentPassword" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                Nouveau mot de passe
              </label>
              <input type="password" name="newPassword" id="newPassword" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirmer le nouveau mot de passe
              </label>
              <input type="password" name="confirmPassword" id="confirmPassword" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 text-right">
          <button type="button" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            Modifier le mot de passe
          </button>
        </div>
      </div>
    </div>;
};
// Addresses Component
const Addresses = () => {
  // Mock addresses data
  const addresses = [{
    id: 1,
    name: 'Domicile',
    address: '123 Rue de Paris',
    city: 'Lyon',
    postalCode: '69000',
    country: 'France',
    phone: '06 12 34 56 78',
    isDefault: true
  }, {
    id: 2,
    name: 'Bureau',
    address: '45 Avenue des Champs-Élysées',
    city: 'Paris',
    postalCode: '75008',
    country: 'France',
    phone: '06 98 76 54 32',
    isDefault: false
  }];
  return <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mes adresses</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {addresses.map(address => <div key={address.id} className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div className="flex items-center">
                <h2 className="text-lg font-medium text-gray-900">
                  {address.name}
                </h2>
                {address.isDefault && <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Par défaut
                  </span>}
              </div>
              <div className="flex space-x-2">
                <button className="text-gray-400 hover:text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
                <button className="text-gray-400 hover:text-red-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="px-6 py-4">
              <address className="not-italic">
                <p>{address.address}</p>
                <p>
                  {address.postalCode} {address.city}
                </p>
                <p>{address.country}</p>
                <p className="mt-2">{address.phone}</p>
              </address>
            </div>
            {!address.isDefault && <div className="px-6 py-4 bg-gray-50 text-center">
                <button className="text-sm text-blue-600 hover:text-blue-800">
                  Définir comme adresse par défaut
                </button>
              </div>}
          </div>)}
        <div className="bg-white shadow rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center p-6">
          <button className="text-gray-500 hover:text-gray-700 flex flex-col items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="mt-2">Ajouter une nouvelle adresse</span>
          </button>
        </div>
      </div>
    </div>;
};
// Main User Account Component
const UserAccount: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  // Navigation items
  const navigation = [{
    name: 'Tableau de bord',
    href: '/mon-compte',
    icon: UserIcon
  }, {
    name: 'Commandes',
    href: '/mon-compte/commandes',
    icon: ShoppingBagIcon
  }, {
    name: 'Adresses',
    href: '/mon-compte/adresses',
    icon: MapPinIcon
  }, {
    name: 'Documents',
    href: '/mon-compte/documents',
    icon: FileTextIcon
  }, {
    name: 'Profil',
    href: '/mon-compte/profil',
    icon: CreditCardIcon
  }];
  return <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="sr-only">Mon compte</h1>
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Mon compte
                </h2>
              </div>
              <nav className="space-y-1">
                {navigation.map(item => {
                const isActive = currentPath === item.href || item.href !== '/mon-compte' && currentPath.startsWith(item.href);
                return <Link key={item.name} to={item.href} className={`flex items-center px-6 py-3 text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                      <item.icon size={20} className={`mr-3 flex-shrink-0 ${isActive ? 'text-blue-500' : 'text-gray-400'}`} />
                      <span>{item.name}</span>
                    </Link>;
              })}
                <div className="px-6 py-3">
                  <div className="border-t border-gray-200 pt-3">
                    <button className="flex items-center w-full text-sm font-medium text-gray-600 hover:text-gray-900">
                      <LogOutIcon size={20} className="mr-3 flex-shrink-0 text-gray-400" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </div>
              </nav>
            </div>
          </aside>
          {/* Main content */}
          <main className="mt-8 lg:mt-0 lg:col-span-9">
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="commandes" element={<Orders />} />
              <Route path="adresses" element={<Addresses />} />
              <Route path="documents" element={<Documents />} />
              <Route path="profil" element={<Profile />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>;
};
export default UserAccount;