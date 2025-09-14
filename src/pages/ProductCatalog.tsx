import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersIcon, XIcon, SearchIcon, FilterIcon } from 'lucide-react';
import ProductCard from '../components/ProductCard';
const ProductCatalog: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const category = searchParams.get('category') || 'tous';
  // Mock data for products
  const products = [{
    id: 1,
    name: 'Glock 17 Gen5',
    category: 'Armes de poing',
    caliber: '9mm',
    price: 699,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 2,
    name: 'Beretta 92FS',
    category: 'Armes de poing',
    caliber: '9mm',
    price: 749,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 3,
    name: 'Remington 870',
    category: "Armes d'épaule",
    caliber: '12',
    price: 549,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: false
  }, {
    id: 4,
    name: 'Savage 110',
    category: "Armes d'épaule",
    caliber: '.308',
    price: 899,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 5,
    name: 'Munitions Winchester 9mm',
    category: 'Munitions',
    caliber: '9mm',
    price: 19.99,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 6,
    name: 'Lunette de visée Leupold VX-5HD',
    category: 'Optiques',
    price: 899,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  },
  // Add more products for better demonstration
  {
    id: 7,
    name: 'Sig Sauer P320',
    category: 'Armes de poing',
    caliber: '9mm',
    price: 829,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 8,
    name: 'Benelli M4',
    category: "Armes d'épaule",
    caliber: '12',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 9,
    name: 'Munitions Federal .308',
    category: 'Munitions',
    caliber: '.308',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 10,
    name: 'Vortex Viper PST Gen II',
    category: 'Optiques',
    price: 1199,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: false
  }, {
    id: 11,
    name: 'Étui de transport rigide',
    category: 'Accessoires',
    price: 129,
    image: 'https://images.unsplash.com/photo-1584292514136-b95a86d0e8eb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }, {
    id: 12,
    name: 'Kit de nettoyage universel',
    category: 'Accessoires',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    inStock: true
  }];
  const filters = [{
    id: 'category',
    name: 'Catégorie',
    options: [{
      value: 'armes-poing',
      label: 'Armes de poing'
    }, {
      value: 'armes-epaule',
      label: "Armes d'épaule"
    }, {
      value: 'munitions',
      label: 'Munitions'
    }, {
      value: 'optiques',
      label: 'Optiques'
    }, {
      value: 'accessoires',
      label: 'Accessoires'
    }]
  }, {
    id: 'caliber',
    name: 'Calibre',
    options: [{
      value: '9mm',
      label: '9mm'
    }, {
      value: '45acp',
      label: '.45 ACP'
    }, {
      value: '308',
      label: '.308'
    }, {
      value: '12',
      label: 'Calibre 12'
    }]
  }, {
    id: 'price',
    name: 'Prix',
    options: [{
      value: '0-200',
      label: 'Moins de 200€'
    }, {
      value: '200-500',
      label: '200€ - 500€'
    }, {
      value: '500-1000',
      label: '500€ - 1000€'
    }, {
      value: '1000+',
      label: 'Plus de 1000€'
    }]
  }, {
    id: 'availability',
    name: 'Disponibilité',
    options: [{
      value: 'in-stock',
      label: 'En stock'
    }, {
      value: 'out-of-stock',
      label: 'Rupture de stock'
    }]
  }];
  const handleFilterChange = (filterId: string, value: string, isChecked: boolean) => {
    setSelectedFilters(prev => {
      const currentValues = prev[filterId] || [];
      if (isChecked) {
        return {
          ...prev,
          [filterId]: [...currentValues, value]
        };
      } else {
        return {
          ...prev,
          [filterId]: currentValues.filter(v => v !== value)
        };
      }
    });
  };
  const resetFilters = () => {
    setSelectedFilters({});
    setSearchTerm('');
  };
  // Filter products based on category, search term, and selected filters
  const filteredProducts = products.filter(p => {
    // Category filter
    if (category !== 'tous') {
      return p.category.toLowerCase().replace(/\s+/g, '-') === category;
    }
    return true;
  }).filter(p => {
    // Search term filter
    if (searchTerm) {
      return p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()) || p.caliber && p.caliber.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  }).filter(p => {
    // Apply selected filters
    for (const [filterId, values] of Object.entries(selectedFilters)) {
      if (values.length === 0) continue;
      switch (filterId) {
        case 'category':
          if (values.length > 0 && !values.includes(p.category.toLowerCase().replace(/\s+/g, '-'))) {
            return false;
          }
          break;
        case 'caliber':
          if (values.length > 0 && (!p.caliber || !values.includes(p.caliber.toLowerCase()))) {
            return false;
          }
          break;
        case 'price':
          const inPriceRange = values.some(range => {
            if (range === '0-200') return p.price < 200;
            if (range === '200-500') return p.price >= 200 && p.price < 500;
            if (range === '500-1000') return p.price >= 500 && p.price < 1000;
            if (range === '1000+') return p.price >= 1000;
            return true;
          });
          if (!inPriceRange) return false;
          break;
        case 'availability':
          const matchesAvailability = values.some(availability => {
            if (availability === 'in-stock') return p.inStock;
            if (availability === 'out-of-stock') return !p.inStock;
            return true;
          });
          if (!matchesAvailability) return false;
          break;
      }
    }
    return true;
  });
  // Animation for products when they load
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
    const elements = document.querySelectorAll('.product-item');
    elements.forEach(el => observer.observe(el));
    return () => {
      elements.forEach(el => observer.unobserve(el));
    };
  }, [filteredProducts.length]);
  return <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-6 pb-24">
          <div className="flex items-center justify-between pb-6 border-b border-gray-200">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 animate-slideInLeft">
              Catalogue
              {category !== 'tous' && <span className="ml-2 text-lg font-normal text-gray-500">
                  {category.replace(/-/g, ' ')}
                </span>}
            </h1>
            {/* Mobile filter dialog button */}
            <button type="button" className="lg:hidden inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500" onClick={() => setMobileFiltersOpen(true)}>
              <FilterIcon size={18} className="mr-2" />
              Filtres
            </button>
          </div>
          <div className="pt-6 lg:grid lg:grid-cols-4 lg:gap-x-8">
            {/* Mobile filter dialog */}
            {mobileFiltersOpen && <div className="fixed inset-0 z-40 flex lg:hidden">
                <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setMobileFiltersOpen(false)}></div>
                <div className="relative ml-auto flex flex-col w-80 max-w-xs h-full bg-white shadow-xl py-4 pb-12 overflow-y-auto animate-slideInRight">
                  <div className="flex items-center justify-between px-4">
                    <h2 className="text-lg font-medium text-gray-900">
                      Filtres
                    </h2>
                    <button type="button" className="text-gray-400 hover:text-gray-500" onClick={() => setMobileFiltersOpen(false)}>
                      <XIcon size={24} />
                    </button>
                  </div>
                  <div className="mt-4 px-4">
                    <div className="relative mb-4">
                      <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full rounded-md border border-gray-300 py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <SearchIcon size={18} className="text-gray-400" />
                      </div>
                    </div>
                    {filters.map(section => <div key={section.id} className="border-t border-gray-200 pt-4 pb-6">
                        <h3 className="text-sm font-medium text-gray-900">
                          {section.name}
                        </h3>
                        <div className="mt-2 space-y-2">
                          {section.options.map(option => <div key={option.value} className="flex items-center">
                              <input id={`mobile-${section.id}-${option.value}`} name={`${section.id}[]`} value={option.value} type="checkbox" checked={(selectedFilters[section.id] || []).includes(option.value)} onChange={e => handleFilterChange(section.id, option.value, e.target.checked)} className="h-4 w-4 border-gray-300 rounded text-purple-600 focus:ring-purple-500" />
                              <label htmlFor={`mobile-${section.id}-${option.value}`} className="ml-3 text-sm text-gray-600">
                                {option.label}
                              </label>
                            </div>)}
                        </div>
                      </div>)}
                    <button onClick={resetFilters} className="mt-4 w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-700 hover:bg-purple-800">
                      Réinitialiser les filtres
                    </button>
                  </div>
                </div>
              </div>}
            {/* Desktop filters */}
            <div className="hidden lg:block animate-slideInLeft">
              <div className="divide-y divide-gray-200 space-y-6">
                {/* Search */}
                <div className="pt-6">
                  <div className="relative">
                    <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full rounded-md border border-gray-300 py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <SearchIcon size={18} className="text-gray-400" />
                    </div>
                  </div>
                </div>
                {/* Filter sections */}
                {filters.map(section => <div key={section.id} className="pt-6">
                    <h3 className="text-sm font-medium text-gray-900">
                      {section.name}
                    </h3>
                    <div className="mt-2 space-y-2">
                      {section.options.map(option => <div key={option.value} className="flex items-center">
                          <input id={`${section.id}-${option.value}`} name={`${section.id}[]`} value={option.value} type="checkbox" checked={(selectedFilters[section.id] || []).includes(option.value)} onChange={e => handleFilterChange(section.id, option.value, e.target.checked)} className="h-4 w-4 border-gray-300 rounded text-purple-600 focus:ring-purple-500" />
                          <label htmlFor={`${section.id}-${option.value}`} className="ml-3 text-sm text-gray-600">
                            {option.label}
                          </label>
                        </div>)}
                    </div>
                  </div>)}
              </div>
              <div className="mt-8 flex items-center justify-between">
                <button type="button" onClick={resetFilters} className="text-sm text-gray-600 hover:text-gray-900">
                  Réinitialiser les filtres
                </button>
                <button type="button" className="bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500">
                  Appliquer
                </button>
              </div>
            </div>
            {/* Product grid */}
            <div className="mt-8 lg:mt-0 lg:col-span-3">
              {/* Sort options */}
              <div className="flex items-center justify-between mb-6">
                <div className="text-sm text-gray-500 animate-fadeIn">
                  {filteredProducts.length} produits
                </div>
                <div>
                  <select className="text-sm border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
                    <option value="newest">Nouveautés</option>
                    <option value="price-asc">Prix: Croissant</option>
                    <option value="price-desc">Prix: Décroissant</option>
                    <option value="name-asc">Nom: A-Z</option>
                  </select>
                </div>
              </div>
              {/* Products */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-6">
                {filteredProducts.length > 0 ? filteredProducts.map((product, index) => <div key={product.id} className="product-item opacity-0 translate-y-10 transition-all duration-700" style={{
                transitionDelay: `${index % 6 * 100}ms`
              }}>
                      <ProductCard {...product} />
                    </div>) : <div className="col-span-3 py-12 text-center">
                    <p className="text-gray-500">
                      Aucun produit ne correspond à votre recherche.
                    </p>
                    <button onClick={resetFilters} className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-700 hover:bg-purple-800">
                      Réinitialiser les filtres
                    </button>
                  </div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default ProductCatalog;