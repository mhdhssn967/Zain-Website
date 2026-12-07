import { Droplets, Leaf, PackageCheck, Award } from 'lucide-react';

const PILLARS = [
  { icon: Droplets, title: 'Cold-Pressed Purity' },
  { icon: Leaf, title: 'Farm-Fresh Sourcing' },
  { icon: PackageCheck, title: 'Hygienic Packaging' },
  { icon: Award, title: 'Tested & Trusted' },
];

export default function QualitySection() {
  return (
    <section id="quality" className="py-8 sm:py-10 bg-[#1E4D2B] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {PILLARS.map(({ icon: Icon, title }) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3 sm:px-4 sm:py-3.5"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F2B705] text-[#1E4D2B] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-xs sm:text-sm font-bold leading-tight">
                {title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
