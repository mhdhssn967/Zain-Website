import { GALLERY_PHOTOS } from '../data/products';

export default function GallerySection() {
  return (
    <section id="gallery" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#7AB838] mb-3">
            Gallery
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight mb-4">
            Inside the World of Zain
          </h2>
          <p className="text-stone-600 text-base sm:text-lg">
            A closer look at our pure coconut oil, traditional flours, and
            hygienically packed kitchen staples.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {GALLERY_PHOTOS.slice(0, 4).map((photo) => (
            <div
              key={photo.id}
              className="group relative rounded-2xl overflow-hidden aspect-square bg-stone-100 border border-stone-200/60 shadow-sm"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-3 pt-8">
                <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
                  {photo.alt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
