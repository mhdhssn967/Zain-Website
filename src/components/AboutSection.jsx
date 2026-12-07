import { CheckCircle2 } from 'lucide-react';
import aboutZainImg from '../assets/about-zain.jpg';

const HIGHLIGHTS = [
  'Cold-pressed extraction & slow-grinding for natural aroma',
  'Zero artificial colors, mineral oils, or preservatives',
];

export default function AboutSection() {
  return (
    <section id="about" className="py-8 sm:py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Image */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="rounded-3xl overflow-hidden shadow-lg border border-stone-100 aspect-[16/10] lg:aspect-[4/3]">
              <img
                src={aboutZainImg}
                alt="Zain Pure Ingredients"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Copy */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#7AB838] mb-2">
              About Zain
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mb-3">
              Rooted in Purity, Crafted for Modern Kitchens
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-5">
              Zain delivers 100% pure cold-pressed sesame (gingelly) oil,
              coconut oil, traditional flours, and freshly ground spices —
              strictly quality-checked so every family meal has authentic taste
              and wholesome nutrition.
            </p>

            <ul className="space-y-2.5">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1E4D2B] shrink-0" />
                  <span className="text-sm text-stone-700 font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
