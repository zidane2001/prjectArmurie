import React from 'react';
import { Link } from 'react-router-dom';
import { TrashIcon, ShoppingCartIcon, ChevronLeftIcon } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
const CartPage: React.FC = () => {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    getCartTotal
  } = useCart();
  // Calculate totals
  const subtotal = getCartTotal();
  const shipping = subtotal > 0 ? 15 : 0; // Example shipping cost
  const total = subtotal + shipping;
  return <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 animate-slideInLeft">
          Votre panier
        </h1>
        {cartItems.length === 0 ? <div className="text-center py-16 animate-fadeIn">
            <ShoppingCartIcon size={64} className="mx-auto text-gray-300" />
            <h2 className="mt-4 text-lg font-medium text-gray-900">
              Votre panier est vide
            </h2>
            <p className="mt-2 text-gray-500">
              Vous n'avez pas encore ajouté d'articles à votre panier.
            </p>
            <div className="mt-6">
              <Link to="/catalogue" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-700 hover:bg-purple-800 transition-all duration-300 transform hover:scale-105">
                Parcourir le catalogue
              </Link>
            </div>
          </div> : <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
            <div className="lg:col-span-7">
              <div className="border-t border-b border-gray-200 divide-y divide-gray-200">
                {cartItems.map((item, index) => <div key={item.id} className="py-6 flex animate-slideInLeft" style={{
              animationDelay: `${index * 100}ms`
            }}>
                    <div className="flex-shrink-0 w-24 h-24 overflow-hidden rounded-md border border-gray-200">
                      <img src={item.image} alt={item.name} className="w-full h-full object-center object-cover" />
                    </div>
                    <div className="ml-4 flex-1 flex flex-col">
                      <div>
                        <div className="flex justify-between text-base font-medium text-gray-900">
                          <h3>
                            <Link to={`/produit/${item.id}`} className="hover:text-purple-800 transition-colors duration-200">
                              {item.name}
                            </Link>
                          </h3>
                          <p className="ml-4">
                            {(item.price * item.quantity).toFixed(2)} €
                          </p>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.category}
                        </p>
                      </div>
                      <div className="flex-1 flex items-end justify-between text-sm">
                        <div className="flex items-center">
                          <span className="mr-3 text-gray-500">Quantité</span>
                          <div className="flex items-center border border-gray-300 rounded-md">
                            <button type="button" className="px-3 py-1 text-gray-600 hover:text-gray-700" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                              -
                            </button>
                            <input type="text" className="w-12 text-center border-none focus:ring-0" value={item.quantity} readOnly />
                            <button type="button" className="px-3 py-1 text-gray-600 hover:text-gray-700" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                              +
                            </button>
                          </div>
                        </div>
                        <button type="button" className="text-red-600 hover:text-red-500 flex items-center transition-colors duration-200" onClick={() => removeFromCart(item.id)}>
                          <TrashIcon size={16} className="mr-1" />
                          <span>Supprimer</span>
                        </button>
                      </div>
                    </div>
                  </div>)}
              </div>
              <div className="mt-6">
                <Link to="/catalogue" className="flex items-center text-purple-700 hover:text-purple-800 transition-colors duration-200">
                  <ChevronLeftIcon size={16} className="mr-1" />
                  <span>Continuer mes achats</span>
                </Link>
              </div>
            </div>
            <div className="mt-10 lg:mt-0 lg:col-span-5 animate-slideInRight">
              <div className="bg-gray-50 rounded-lg px-6 py-6 sm:p-6 lg:p-8 shadow-md transform transition-all duration-500 hover:shadow-lg">
                <h2 className="text-lg font-medium text-gray-900">
                  Récapitulatif de la commande
                </h2>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-600">Sous-total</p>
                    <p className="text-gray-900 font-medium">
                      {subtotal.toFixed(2)} €
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-gray-600">Frais de livraison</p>
                    <p className="text-gray-900 font-medium">
                      {shipping.toFixed(2)} €
                    </p>
                  </div>
                  <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                    <p className="text-base font-medium text-gray-900">Total</p>
                    <p className="text-xl font-bold text-gray-900 animate-pulse">
                      {total.toFixed(2)} €
                    </p>
                  </div>
                </div>
                <div className="mt-8">
                  <Link to="/authentification?redirect=commande" className="w-full bg-purple-700 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 transform hover:scale-105">
                    Commander
                  </Link>
                </div>
                <div className="mt-6 text-center text-sm text-gray-500">
                  <p>
                    En passant commande, vous acceptez nos{' '}
                    <Link to="/cgv" className="text-purple-700 hover:text-purple-800 transition-colors duration-200">
                      Conditions Générales de Vente
                    </Link>
                  </p>
                </div>
              </div>
              <div className="mt-6 bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-sm font-medium text-gray-900">
                  Information importante
                </h3>
                <div className="mt-2 text-sm text-gray-500">
                  <p>
                    Pour finaliser votre commande, vous devrez vous connecter ou
                    créer un compte et fournir les documents requis (pièce
                    d'identité, permis de chasse ou licence de tir).
                  </p>
                </div>
              </div>
            </div>
          </div>}
      </div>
    </div>;
};
export default CartPage;