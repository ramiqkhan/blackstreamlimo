import React from 'react';
import ch from '../../assets/cars/ch.jpg'; 

export default function WhyChooseUs() {
  const features = [
    {
      icon: (
        <svg className="w-4 h-4 text-[#cda250]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: 'Professional Chauffeurs',
      desc: 'Licensed, background-checked, and rigorously trained to the absolute highest standards of discretion, protective safety, and white-glove hospitality.'
    },
    {
      icon: (
        <svg className="w-4 h-4 text-[#cda250]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      ),
      title: 'Real-Time Flight Tracking',
      desc: 'We continuously monitor commercial and private arrivals. No matter if your flight is early or delayed, your chauffeur is on-site before you touch down.'
    },
    {
      icon: (
        <svg className="w-4 h-4 text-[#cda250]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: '24/7 Dispatch Availability',
      desc: 'Late-night arrivals, early morning board meetings, or impromptu adjustments—our dedicated dispatch team operations are live 365 days a year.'
    },
    {
      icon: (
        <svg className="w-4 h-4 text-[#cda250]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
      title: 'Immaculate Fleet',
      desc: 'Every luxury sedan, SUV, sprinter, and party bus is meticulously detailed, sanitized, and fully provisioned with premium refreshments.'
    }
  ];

  return (
    <section className="relative overflow-hidden border-t border-b border-[#cda250]/20 bg-gradient-to-b from-zinc-100 via-white to-zinc-100 dark:from-zinc-900 dark:via-black dark:to-zinc-900 py-24 text-zinc-800 dark:text-stone-100 transition-all duration-300">      
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[600px] h-[600px] bg-[#cda250]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Block: Text & Features (5 Columns) */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-xs uppercase tracking-[0.35em] text-[#cda250] font-bold block mb-3">
                Why Choose Us
              </span>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-zinc-900 dark:text-white font-light tracking-tight mb-5">
                Where Every Ride is First-Class
              </h2>
              <div className="w-16 h-[2px] bg-[#cda250] mb-6" />
              <p className="text-zinc-600 dark:text-stone-400 text-sm font-light leading-relaxed">
                At Blackstream Limo, we believe luxury is far more than a premium vehicle—it is a thoroughly integrated, stress-free transit experience tailored to your exact pacing.
              </p>
            </div>

            {/* Features List */}
            <div className="space-y-3">
              {features.map((item, idx) => (
                <div 
                  key={idx}
                  className="group relative flex items-start space-x-4 p-4 rounded-lg bg-zinc-900/5 dark:bg-zinc-900/40 hover:bg-white dark:hover:bg-zinc-900/90 border border-zinc-200/60 dark:border-zinc-800/60 hover:border-[#cda250]/40 transition-all duration-300 ease-out shadow-sm hover:shadow-lg"
                >
                  <div className="w-9 h-9 rounded bg-[#cda250]/10 border border-[#cda250]/20 group-hover:border-[#cda250] flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                    {item.icon}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-zinc-900 dark:text-stone-100 group-hover:text-[#cda250] transition-colors duration-300">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-stone-400 font-light leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Block: Expanded Widescreen Image (7 Columns) */}
          <div className="lg:col-span-7">
            <div className="relative group rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-950 p-2 shadow-2xl shadow-black/80">
              
              {/* Corner Frame Markers */}
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-[#cda250] rounded-tl z-20 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-[#cda250] rounded-br z-20 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />

              {/* Widescreen 16:9 Aspect Ratio Container */}
              <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] bg-black rounded-lg overflow-hidden flex items-center justify-center">
                <img 
                  src={ch}
                  alt="Blackstream Limo Fleet" 
                  className="w-full h-full object-cover transform transition-all duration-700 ease-out group-hover:scale-105 filter brightness-75 contrast-110"
                />
                
                {/* Dark Luxury Overlay Layer */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30 mix-blend-multiply pointer-events-none" />

                {/* Subtle Radial Vignette for Depth */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(0,0,0,0.65)_100%)] pointer-events-none" />
                
                {/* Floating Bottom Badge */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-lg bg-zinc-950/80 border border-zinc-800/80 backdrop-blur-md flex items-center justify-between z-10">
                  <div>
                    <span className="text-[9px] tracking-[0.3em] uppercase text-[#cda250] block font-bold">
                      The Gold Standard
                    </span>
                    <p className="font-serif text-base md:text-lg font-light text-white tracking-wide">
                      Flawless arrivals, every single time.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}