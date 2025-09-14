import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCartIcon, UserIcon, SearchIcon, MenuIcon, XIcon } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
const Navbar: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    getCartCount
  } = useCart();
  const cartItemCount = getCartCount();
  const categories = [{
    name: 'Armes de poing',
    href: '/catalogue?category=armes-poing'
  }, {
    name: "Armes d'épaule",
    href: '/catalogue?category=armes-epaule'
  }, {
    name: 'Munitions',
    href: '/catalogue?category=munitions'
  }, {
    name: 'Optiques',
    href: '/catalogue?category=optiques'
  }, {
    name: 'Accessoires',
    href: '/catalogue?category=accessoires'
  }];
  return <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center">
              <span className="text-xl font-bold text-gray-800">Armurerie</span>
            </Link>
          </div>
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {categories.map(category => <Link key={category.name} to={category.href} className="text-gray-600 hover:text-purple-800 px-3 py-2 text-sm font-medium transition-colors duration-200">
                {category.name}
              </Link>)}
          </nav>
          {/* Search, Cart and User Icons */}
          <div className="flex items-center">
            <div className="hidden md:block">
              {isSearchOpen ? <div className="relative">
                  <input type="text" placeholder="Rechercher..." className="w-64 rounded-md border border-gray-300 py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                  <button className="absolute right-3 top-2.5" onClick={() => setIsSearchOpen(false)}>
                    <XIcon size={18} className="text-gray-400" />
                  </button>
                </div> : <button className="p-2 text-gray-600 hover:text-purple-800 transition-colors duration-200" onClick={() => setIsSearchOpen(true)}>
                  <SearchIcon size={20} />
                </button>}
            </div>
            <Link to="/panier" className="p-2 ml-4 text-gray-600 hover:text-purple-800 relative transition-colors duration-200">
              <ShoppingCartIcon size={20} />
              {cartItemCount > 0 && <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-purple-700 rounded-full animate-pulse">
                  {cartItemCount}
                </span>}
            </Link>
            <Link to="/authentification" className="p-2 ml-4 text-gray-600 hover:text-purple-800 transition-colors duration-200">
              <UserIcon size={20} />
            </Link>
            {/* Mobile menu button */}
            <button className="md:hidden ml-4 p-2 text-gray-600 hover:text-purple-800 focus:outline-none transition-colors duration-200" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <XIcon size={24} /> : <MenuIcon size={24} />}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      {isMobileMenuOpen && <div className="md:hidden bg-white shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <div className="px-4 py-2">
              <div className="relative">
                <input type="text" placeholder="Rechercher..." className="w-full rounded-md border border-gray-300 py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <SearchIcon size={18} className="text-gray-400" />
                </div>
              </div>
            </div>
            {categories.map(category => <Link key={category.name} to={category.href} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-purple-800 hover:bg-gray-50 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>
                {category.name}
              </Link>)}
          </div>
        </div>}
    </header>;
};
export default Navbar;