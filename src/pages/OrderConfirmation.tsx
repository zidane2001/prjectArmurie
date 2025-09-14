import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircleIcon, ClockIcon } from 'lucide-react';
const OrderConfirmation: React.FC = () => {
  // Mock order data
  const order = {
    number: 'CMD-12345678',
    date: new Date().toLocaleDateString('fr-FR'),
    total: 738.98,
    status: 'En attente de validation administrative'
  };
  return <div className="bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 text-center">
            <CheckCircleIcon size={48} className="mx-auto text-green-500" />
            <h1 className="mt-4 text-3xl font-bold text-gray-900">
              Merci pour votre commande!
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Votre commande a été enregistrée et est en attente de validation.
            </p>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Numéro de commande
                </dt>
                <dd className="mt-1 text-sm text-gray-900">{order.number}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Date</dt>
                <dd className="mt-1 text-sm text-gray-900">{order.date}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Total</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {order.total.toFixed(2)} €
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Statut</dt>
                <dd className="mt-1 flex items-center text-sm text-amber-600">
                  <ClockIcon size={16} className="mr-1.5" />
                  {order.status}
                </dd>
              </div>
            </dl>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
            <h2 className="text-lg font-medium text-gray-900">
              Prochaines étapes
            </h2>
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-5 w-5 text-amber-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-amber-800">
                    Validation administrative en cours
                  </h3>
                  <div className="mt-2 text-sm text-amber-700">
                    <p>
                      Notre équipe vérifie actuellement les documents fournis.
                      Cette étape peut prendre jusqu'à 48 heures ouvrées. Vous
                      serez informé par email dès que votre commande sera
                      validée et en cours de préparation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <ul className="mt-6 space-y-4">
              <li className="border-l-4 border-green-400 bg-green-50 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">
                      Commande enregistrée
                    </p>
                  </div>
                </div>
              </li>
              <li className="border-l-4 border-amber-400 bg-amber-50 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ClockIcon className="h-5 w-5 text-amber-500" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-amber-800">
                      Validation administrative
                    </p>
                  </div>
                </div>
              </li>
              <li className="border-l-4 border-gray-200 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-500">
                      Préparation de la commande
                    </p>
                  </div>
                </div>
              </li>
              <li className="border-l-4 border-gray-200 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-500">Expédition</p>
                  </div>
                </div>
              </li>
              <li className="border-l-4 border-gray-200 p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-gray-500">Livraison</p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:px-6 text-center">
            <p className="text-sm text-gray-600 mb-4">
              Un email de confirmation a été envoyé à votre adresse email. Vous
              pouvez également suivre l'état de votre commande dans votre espace
              client.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
              <Link to="/mon-compte/commandes" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                Voir ma commande
              </Link>
              <Link to="/" className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default OrderConfirmation;