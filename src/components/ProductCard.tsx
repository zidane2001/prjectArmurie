import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { ShoppingCartIcon, CheckIcon } from 'lucide-react';
interface ProductCardProps {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  caliber?: string;
  inStock: boolean;
}
const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  category,
  price,
  image,
  caliber,
  inStock
}) => {
  const {
    addToCart
  } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart({
      id,
      name,
      category,
      price,
      quantity: 1,
      image
    });
    // Show added animation
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };
  return <div className="group relative bg-gray-900 rounded-lg overflow-hidden shadow-md hover:shadow-lg border border-gray-800 transition-all duration-300" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      {/* Image container with consistent aspect ratio */}
      <div className="relative w-full pb-[75%] overflow-hidden">
        <Link to={`/produit/${id}`} className="block absolute inset-0">
          {!imageLoaded && <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
              <div className="w-8 h-8 border-4 border-gray-700 border-t-purple-500 rounded-full animate-spin"></div>
            </div>}
          <img src={image} alt={name} onLoad={() => setImageLoaded(true)} className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-110' : 'scale-100'} ${imageLoaded ? 'opacity-100' : 'opacity-0'}`} />
          {/* Status badges */}
          {!inStock && <div className="absolute top-2 right-2 bg-red-700 text-white text-xs font-bold px-2 py-1 rounded">
              Rupture de stock
            </div>}
        </Link>
      </div>
      {/* Product info */}
      <div className="p-4">
        <div className="flex flex-col h-24">
          <h3 className="text-sm font-medium text-gray-100 line-clamp-2 mb-1">
            <Link to={`/produit/${id}`} className="hover:text-purple-400 transition-colors duration-200">
              {name}
            </Link>
          </h3>
          <div className="mt-auto">
            <p className="text-xs text-gray-400 mb-1">{category}</p>
            {caliber && <p className="text-xs text-gray-400">Calibre: {caliber}</p>}
          </div>
        </div>
        {/* Price and add to cart */}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-200">
            {price.toFixed(2)} €
          </p>
          <button disabled={!inStock || isAdded} onClick={handleAddToCart} aria-label={isAdded ? 'Produit ajouté' : inStock ? 'Ajouter au panier' : 'Produit indisponible'} className={`flex items-center justify-center p-2 rounded-full transition-all duration-300 ${isAdded ? 'bg-green-600 text-white' : inStock ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}>
            {isAdded ? <CheckIcon size={18} /> : <ShoppingCartIcon size={18} />}
          </button>
        </div>
        {/* Full width add to cart button that appears on hover */}
        <div className={`mt-3 transition-all duration-300 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
          <button disabled={!inStock || isAdded} onClick={handleAddToCart} className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-all duration-300 flex items-center justify-center
              ${isAdded ? 'bg-green-600' : inStock ? 'bg-purple-600 hover:bg-purple-500' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}>
            {isAdded ? <>
                <CheckIcon size={16} className="mr-1" />
                <span className="animate-fadeIn">Ajouté</span>
              </> : <>
                <ShoppingCartIcon size={16} className="mr-1" />
                {inStock ? 'Ajouter au panier' : 'Indisponible'}
              </>}
          </button>
        </div>
      </div>
    </div>;
};
export default ProductCard;