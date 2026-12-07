import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import cover1 from '../assets/coverimages/1.jpeg';
import cover2 from '../assets/coverimages/2.png';
import cover3 from '../assets/coverimages/3.png';

const COVER_IMAGES = [cover1, cover2, cover3];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % COVER_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="pt-16 sm:pt-20 bg-[#FAFAF8]">
      {/* Full-bleed Transitioning Cover Image Banner (Consistent Height, No Bars) */}
      <div className="relative aspect-[4/3] sm:aspect-[16/9] max-h-[75vh] w-full overflow-hidden">
        {COVER_IMAGES.map((src, idx) => (
          <img
            key={idx}
            src={src}
            alt="Zain Pure Coconut Oil & Natural Products"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
              idx === activeIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Bottom gradient for readable heading */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

        {/* Heading positioned at the bottom in front of the images */}
        <div className="absolute inset-x-0 bottom-0 z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 text-center">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-md">
            Pureness in Every Drop,{' '}
            <span className="text-[#F2B705]">Tradition</span> in Every Bite.
          </h1>
        </div>
      </div>

      {/* Everything else below the hero image */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 text-center">
        <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl mx-auto mb-8">
          Zain brings you authentic, cold-pressed coconut oil, freshly milled
          traditional flours, and farm-sourced spices — crafted with zero
          additives for healthy, flavorful family meals.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#1E4D2B] text-white font-semibold hover:bg-[#15381F] transition-all shadow-md hover:shadow-lg"
          >
            Explore Products
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#about"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-stone-800 font-semibold border border-stone-200 hover:border-[#1E4D2B]/40 hover:bg-stone-50 transition-all"
          >
            Our Story
          </a>
        </div>

        {/* Trust indicators */}
        <div className="mt-10 pt-8 border-t border-stone-200 grid grid-cols-3 gap-4 max-w-md mx-auto">
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#1E4D2B]">100%</p>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">Pure &amp; Natural</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#1E4D2B]">12+</p>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">Kitchen Staples</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-[#1E4D2B]">0%</p>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">Preservatives</p>
          </div>
        </div>
      </div>
    </section>
  );
}
