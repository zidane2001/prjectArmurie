import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeftIcon, InfoIcon, ShieldIcon, TruckIcon, ShoppingCartIcon, CheckIcon } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import ProductCard from '../components/ProductCard';
const ProductDetail: React.FC = () => {
  const {
    id
  } = useParams<{
    id: string;
  }>();
  const {
    addToCart
  } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  // Mock product data - in a real app this would come from an API call
  const product = {
    id: Number(id),
    name: 'Glock 17 Gen5',
    category: 'Armes de poing',
    caliber: '9mm',
    price: 699,
    description: 'Le Glock 17 Gen5 est un pistolet semi-automatique de calibre 9mm. Cette cinquième génération offre une meilleure prise en main, une détente améliorée et une plus grande précision.',
    features: ['Calibre: 9mm Parabellum', 'Capacité: 17+1 cartouches', 'Longueur totale: 204 mm', 'Poids (non chargé): 710g', 'Système de sécurité Safe Action®'],
    legalRequirements: ['Catégorie B - Soumis à autorisation', 'Permis de chasse ou licence de tir sportif', "Carte d'identité valide", 'Justificatif de domicile de moins de 3 mois'],
    images: ['https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    inStock: true,
    relatedProducts: [{
      id: 2,
      name: 'Beretta 92FS',
      category: 'Armes de poing',
      price: 749,
      image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      inStock: true
    }, {
      id: 5,
      name: 'Munitions Winchester 9mm',
      category: 'Munitions',
      price: 19.99,
      image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      inStock: true,
      caliber: '9mm'
    }, {
      id: 7,
      name: 'Holster Safariland 6360',
      category: 'Accessoires',
      price: 129.99,
      image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      inStock: true
    }]
  };
  // Set first image as selected image on component mount
  useEffect(() => {
    if (product.images.length > 0) {
      setSelectedImage(product.images[0]);
    }
  }, [product.images]);
  const handleQuantityChange = (value: number) => {
    if (value >= 1) {
      setQuantity(value);
    }
  };
  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: quantity,
      image: product.images[0]
    });
    // Show added animation
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };
  return <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="mb-6">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex items-center space-x-2">
              <li>
                <Link to="/" className="text-gray-500 hover:text-purple-800 transition-colors duration-200">
                  Accueil
                </Link>
              </li>
              <span className="text-gray-400">/</span>
              <li>
                <Link to="/catalogue" className="text-gray-500 hover:text-purple-800 transition-colors duration-200">
                  Catalogue
                </Link>
              </li>
              <span className="text-gray-400">/</span>
              <li>
                <Link to={`/catalogue?category=${product.category.toLowerCase().replace(/\s+/g, '-')}`} className="text-gray-500 hover:text-purple-800 transition-colors duration-200">
                  {product.category}
                </Link>
              </li>
              <span className="text-gray-400">/</span>
              <li className="text-gray-900 font-medium truncate">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
          {/* Product images */}
          <div className="lg:max-w-lg lg:self-start animate-fadeIn">
            <div className={`aspect-w-1 aspect-h-1 rounded-lg overflow-hidden relative ${isImageZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setIsImageZoomed(!isImageZoomed)}>
              <img src={selectedImage} alt={product.name} className={`w-full h-full object-center object-cover transition-transform duration-500 ${isImageZoomed ? 'scale-150' : 'scale-100'}`} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {product.images.map((image, idx) => <div key={idx} className={`aspect-w-1 aspect-h-1 rounded-md overflow-hidden cursor-pointer border-2 transition-all duration-200 hover:opacity-80 ${selectedImage === image ? 'border-purple-500 shadow-md' : 'border-transparent'}`} onClick={() => setSelectedImage(image)}>
                  <img src={image} alt={`${product.name} - Vue ${idx + 1}`} className="w-full h-full object-center object-cover" />
                </div>)}
            </div>
          </div>
          {/* Product details */}
          <div className="mt-10 lg:mt-0 animate-fadeIn" style={{
          animationDelay: '0.2s'
        }}>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            <div className="mt-3">
              <h2 className="sr-only">Informations produit</h2>
              <p className="text-3xl text-gray-900">
                {product.price.toFixed(2)} €
              </p>
            </div>
            <div className="mt-6">
              <h3 className="sr-only">Description</h3>
              <p className="text-base text-gray-700">{product.description}</p>
            </div>
            {/* Features */}
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900">
                Caractéristiques
              </h3>
              <ul className="mt-2 space-y-2">
                {product.features.map((feature, idx) => <li key={idx} className="text-sm text-gray-600 flex items-start animate-slideInLeft" style={{
                animationDelay: `${idx * 100}ms`
              }}>
                    <span className="flex-shrink-0 w-5 h-5 text-purple-500">
                      •
                    </span>
                    <span>{feature}</span>
                  </li>)}
              </ul>
            </div>
            {/* Legal requirements */}
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-md animate-fadeIn" style={{
            animationDelay: '0.5s'
          }}>
              <div className="flex items-start">
                <InfoIcon size={20} className="flex-shrink-0 text-amber-600 mt-0.5" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-amber-800">
                    Documents requis pour l'achat
                  </h3>
                  <ul className="mt-2 text-sm text-amber-700 space-y-1">
                    {product.legalRequirements.map((req, idx) => <li key={idx}>{req}</li>)}
                  </ul>
                  <p className="mt-2 text-sm text-amber-700">
                    Ces documents seront à fournir lors du processus de
                    commande.
                  </p>
                </div>
              </div>
            </div>
            {/* Quantity and add to cart */}
            <div className="mt-6">
              <div className="flex items-center">
                <h3 className="text-sm font-medium text-gray-900 mr-3">
                  Quantité
                </h3>
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button type="button" className="px-3 py-1 text-gray-600 hover:text-gray-700" onClick={() => handleQuantityChange(quantity - 1)} disabled={quantity <= 1}>
                    -
                  </button>
                  <input type="text" className="w-12 text-center border-none focus:ring-0" value={quantity} readOnly />
                  <button type="button" className="px-3 py-1 text-gray-600 hover:text-gray-700" onClick={() => handleQuantityChange(quantity + 1)}>
                    +
                  </button>
                </div>
              </div>
              <div className="mt-6">
                <button type="button" className={`w-full border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white transition-all duration-300 ${!product.inStock ? 'opacity-50 cursor-not-allowed bg-gray-400' : isAddedToCart ? 'bg-green-600' : 'bg-purple-700 hover:bg-purple-800 transform hover:scale-[1.02]'}`} onClick={handleAddToCart} disabled={!product.inStock || isAddedToCart}>
                  {isAddedToCart ? <>
                      <CheckIcon className="mr-2" size={20} />
                      Ajouté au panier
                    </> : <>
                      <ShoppingCartIcon className="mr-2" size={20} />
                      {product.inStock ? 'Ajouter au panier' : 'Produit indisponible'}
                    </>}
                </button>
              </div>
            </div>
            {/* Shipping and returns */}
            <div className="mt-6 border-t border-gray-200 pt-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <TruckIcon size={20} className="flex-shrink-0 text-gray-400" />
                  <p className="ml-3 text-sm text-gray-600">
                    Livraison par transporteur spécialisé (armes) sous 5-7 jours
                    ouvrés
                  </p>
                </div>
                <div className="flex items-start">
                  <ShieldIcon size={20} className="flex-shrink-0 text-gray-400" />
                  <p className="ml-3 text-sm text-gray-600">
                    Garantie 2 ans sur les défauts de fabrication
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Related products */}
        <div className="mt-16 border-t border-gray-200 pt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Produits associés
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {product.relatedProducts.map(relatedProduct => <div key={relatedProduct.id} className="animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
                <ProductCard {...relatedProduct} />
              </div>)}
          </div>
        </div>
      </div>
    </div>;
};
export default ProductDetail;