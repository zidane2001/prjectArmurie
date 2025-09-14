import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon } from 'lucide-react';
import ProductCard from '../components/ProductCard';
const HomePage: React.FC = () => {
  // Refs for animation elements
  const heroRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);
  // Mock data for featured products
  const featuredProducts = [{
    id: 1,
    name: 'Glock 17 Gen5',
    category: 'Arme de poing',
    price: 699,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true,
    caliber: '9mm'
  }, {
    id: 2,
    name: 'Remington 870',
    category: 'Fusil à pompe',
    price: 549,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true,
    caliber: '12'
  }, {
    id: 3,
    name: 'Lunette de visée Leupold VX-5HD',
    category: 'Optique',
    price: 899,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 4,
    name: 'Munitions Winchester 9mm',
    category: 'Munitions',
    price: 19.99,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true,
    caliber: '9mm'
  }];
  const categories = [{
    id: 1,
    name: 'Armes de poing',
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }, {
    id: 2,
    name: "Armes d'épaule",
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }, {
    id: 3,
    name: 'Munitions',
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }, {
    id: 4,
    name: 'Optiques',
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  }];
  // New testimonials section
  const testimonials = [{
    id: 1,
    name: 'Jean D.',
    role: 'Chasseur',
    content: 'Un service impeccable et un suivi administratif parfait. Je recommande vivement cette armurerie pour son professionnalisme.',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
  }, {
    id: 2,
    name: 'Marie L.',
    role: 'Tireuse sportive',
    content: "La qualité des produits et les conseils personnalisés font toute la différence. Je suis cliente depuis 3 ans et je n'irai nulle part ailleurs.",
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  }, {
    id: 3,
    name: 'Philippe M.',
    role: 'Collectionneur',
    content: 'La sélection de produits est impressionnante et les délais de livraison sont respectés. Un grand professionnalisme dans la gestion des documents administratifs.',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg'
  }];
  // Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, {
      threshold: 0.1
    });
    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(el => observer.observe(el));
    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, []);
  return <div>
      {/* Hero Section with Animation */}
      <section ref={heroRef} className="relative bg-gray-900 text-white">
        <div className="absolute inset-0 bg-center bg-cover opacity-30" style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=1200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3')"
      }}></div>
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 animate-slideInBottom">
            Armurerie Professionnelle
          </h1>
          <p className="text-xl max-w-3xl mb-8 animate-slideInBottom" style={{
          animationDelay: '0.2s'
        }}>
            Découvrez notre sélection d'armes, munitions et accessoires de
            qualité avec un service professionnel et conforme à la législation.
          </p>
          <div className="flex flex-wrap justify-center gap-4 animate-slideInBottom" style={{
          animationDelay: '0.4s'
        }}>
            <Link to="/catalogue" className="bg-purple-700 text-white px-6 py-3 rounded-md font-medium hover:bg-purple-800 transition-colors duration-300 transform hover:scale-105">
              Parcourir le catalogue
            </Link>
            <Link to="/authentification" className="bg-transparent border-2 border-white px-6 py-3 rounded-md font-medium hover:bg-white hover:text-gray-900 transition-colors duration-300 transform hover:scale-105">
              Connexion / Inscription
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section with Animation */}
      <section ref={categoriesRef} className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            Catégories
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => <Link key={category.id} to={`/catalogue?category=${category.name.toLowerCase().replace(/\s+/g, '-')}`} className={`group animate-on-scroll opacity-0 translate-y-10 transition-all duration-700 delay-${index * 100}`} style={{
            transitionDelay: `${index * 100}ms`
          }}>
                <div className="relative overflow-hidden rounded-lg shadow-lg h-64 transform transition-transform duration-500 hover:scale-105">
                  <img src={category.image} alt={category.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                    <div className="p-6 w-full">
                      <h3 className="text-xl font-semibold text-white">
                        {category.name}
                      </h3>
                      <div className="mt-2 flex items-center text-white text-sm group-hover:translate-x-2 transition-transform duration-300">
                        <span>Découvrir</span>
                        <ChevronRightIcon size={16} className="ml-1 group-hover:ml-2 transition-all duration-300" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>)}
          </div>
        </div>
      </section>

      {/* Featured Products with Animation */}
      <section ref={productsRef} className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
              Produits en vedette
            </h2>
            <Link to="/catalogue" className="text-purple-700 hover:text-purple-800 flex items-center group animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
              Voir tout
              <ChevronRightIcon size={16} className="ml-1 group-hover:ml-2 transition-all duration-300" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => <div key={product.id} className="animate-on-scroll opacity-0 translate-y-10 transition-all duration-700 staggered-item" style={{
            transitionDelay: `${index * 100}ms`
          }}>
                <ProductCard {...product} />
              </div>)}
          </div>
        </div>
      </section>

      {/* New Testimonials Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            Ce que disent nos clients
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => <div key={testimonial.id} className="bg-gray-50 p-6 rounded-lg shadow-sm border border-gray-100 animate-on-scroll opacity-0 translate-y-10 transition-all duration-700" style={{
            transitionDelay: `${index * 150}ms`
          }}>
                <div className="flex items-center mb-4">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover mr-4" />
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.content}"</p>
                <div className="mt-4 flex">
                  {[...Array(5)].map((_, i) => <svg key={i} className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>)}
                </div>
              </div>)}
          </div>
        </div>
      </section>

      {/* Legal Notice Banner */}
      <section className="bg-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-on-scroll opacity-0 translate-y-10 transition-all duration-700">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Information légale
            </h3>
            <p className="text-gray-600">
              Conformément à la législation en vigueur, l'achat d'armes et de
              certains accessoires nécessite la présentation de documents
              spécifiques (permis de chasse, licence de tir, carte d'identité).
              Ces documents vous seront demandés lors de la finalisation de
              votre commande.
            </p>
          </div>
        </div>
      </section>
    </div>;
};
export default HomePage;