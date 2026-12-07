import logo from '../assets/logo.webp';

export default function Footer() {
  return (
    <footer className="bg-[#15381F] text-stone-200 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="inline-block bg-white rounded-2xl px-3 py-2 mb-4">
              <img src={logo} alt="Zain Logo" className="h-10 w-auto object-contain" />
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">
              100% pure cold-pressed coconut oil, traditional flours, and
              authentic spices crafted for healthy everyday cooking.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2B705] mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Products</a></li>
              <li><a href="#quality" className="hover:text-white transition-colors">Quality Promise</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2B705] mb-4">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#products" className="hover:text-white transition-colors">Pure Oils</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Flours &amp; Powders</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Spices &amp; Masalas</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Traditional Specials</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#F2B705] mb-4">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>Ph: 8589 024 268</li>
              <li>Zain Mill, Panampad Valavu</li>
              <li>Purangu P.O., Malappuram - 679584</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>&copy; {new Date().getFullYear()} Zain Foods. All rights reserved.</p>
          <p>Crafted with purity &amp; care.</p>
        </div>
      </div>
    </footer>
  );
}
