import { useState, useEffect } from 'react';
import { Eye, Search } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../store/useStore';
import ProductModal from './ProductModal';

export default function ProductsSection() {
  const products = useStore((s) => s.products);
  const fetchProducts = useStore((s) => s.fetchProducts);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.shortDesc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="products" className="pt-8 pb-14 sm:pt-12 sm:pb-20 bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#7AB838] mb-3">
            Our Product Range
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mb-4">
            Wholesome Essentials for Every Kitchen
          </h2>
          <p className="text-stone-600 text-base sm:text-lg">
            Explore our range of pure cold-pressed oils, traditional flours,
            and freshly ground spices.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                  activeCategory === category
                    ? 'bg-[#1E4D2B] text-white shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-stone-200 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
            <p className="text-stone-500 font-medium">
              No products matched your search. Try another keyword or category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="group cursor-pointer bg-white rounded-2xl sm:rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-stone-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {product.badge && (
                    <span className="hidden sm:inline-block absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F2B705] text-[#1E4D2B] text-xs font-bold shadow-sm">
                      {product.badge}
                    </span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 sm:px-4 pt-8 pb-2 sm:pb-3">
                    <h3 className="text-xs sm:text-base font-bold text-white group-hover:text-[#F2B705] transition-colors line-clamp-2 leading-tight">
                      {product.name}
                    </h3>
                  </div>
                </div>

                <div className="hidden sm:flex p-5 pt-2 flex-1 flex-col">
                  <span className="text-xs font-semibold text-[#7AB838] uppercase tracking-wider mb-1">
                    {product.category}
                  </span>
                  <p className="text-sm text-stone-600 line-clamp-2 mb-4 flex-1">
                    {product.shortDesc}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                    <div className="flex flex-wrap gap-1.5">
                      {product.sizes.slice(0, 3).map((size) => (
                        <span
                          key={size}
                          className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-xs font-medium"
                        >
                          {size}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4D2B]">
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </section>
  );
}
