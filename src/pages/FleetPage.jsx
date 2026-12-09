import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Briefcase, ShieldCheck, Sparkles, X, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const API_BASE_URL = 'https://backend-i0k2vyhqi-blackstream.vercel.app';

export default function FleetPage() {
  const navigate = useNavigate();
  const [fleetData, setFleetData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeCar, setActiveCar] = useState(null);

  // Fetch vehicles from the deployed backend API on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/vehicles`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch fleet collection (Status: ${res.status})`);
        }
        return res.json();
      })
      .then((result) => {
        const rawVehicles = Array.isArray(result) ? result : (result.data || []);

        const formattedData = rawVehicles.map((item) => ({
          id: item._id || item.id || item.customId,
          customId: item.customId,
          category: item.category || 'Sedans',
          model: item.model || 'Luxury Vehicle',
          tagline: item.tagline || 'Excellence in Motion',
          description: item.description || 'Experience ultimate comfort and premier luxury performance.',
          specs: {
            passengers: item.specs?.passengers || '3',
            luggage: item.specs?.luggage || '3',
            safety: item.specs?.safety || 'Standard',
            comfort: item.specs?.comfort || 'Luxury',
          },
          image: item.image?.url || item.image || '',
        }));

        setFleetData(formattedData);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching fleet data:', err);
        setErrorMessage('Unable to connect to the fleet server. Please try again later.');
        setLoading(false);
      });
  }, []);

  const categories = useMemo(() => {
    const uniqueCats = Array.from(new Set(fleetData.map((car) => car.category)));
    return ['All', ...uniqueCats];
  }, [fleetData]);

  const filteredFleet = useMemo(() => {
    if (selectedCategory === 'All') return fleetData;
    return fleetData.filter((car) => car.category === selectedCategory);
  }, [selectedCategory, fleetData]);

  // Close the detail panel with Escape and lock page scroll while it is open
  useEffect(() => {
    if (!activeCar) return;
    const onKey = (e) => e.key === 'Escape' && setActiveCar(null);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeCar]);

  const handleBookNow = (car) => {
    navigate(`/book?vehicle=${encodeURIComponent(car.id)}`);
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-800 dark:text-stone-100">
      <Navbar />

      {/* Page Hero Header */}
      <section className="relative py-20 overflow-hidden border-b border-[#cda250]/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(205,162,80,0.05),transparent_60%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <span className="text-xs uppercase tracking-[0.4em] text-[#cda250] font-semibold block mb-3">
            Elite Luxury Fleet
          </span>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-zinc-900 dark:text-white uppercase">
            The <span className="font-semibold italic text-[#cda250] normal-case">Blackstream</span> Collection
          </h1>
          <p className="max-w-2xl mx-auto mt-6 text-sm md:text-base text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
            Explore our chauffeured fleet. Select any vehicle to view its full specifications and reserve it for your journey.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center items-center min-h-[400px] text-[#cda250] font-serif tracking-widest uppercase text-sm animate-pulse">
              Loading Fleet Collection...
            </div>
          ) : errorMessage || fleetData.length === 0 ? (
            <div className="flex justify-center items-center min-h-[400px] text-stone-400 font-serif tracking-widest uppercase text-sm text-center px-4">
              {errorMessage || 'No vehicles found in collection.'}
            </div>
          ) : (
            <>
              {/* Category Filter Tabs */}
              <div className="flex flex-wrap justify-center gap-2 mb-12">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded border ${
                      selectedCategory === cat
                        ? 'bg-[#cda250] border-[#cda250] text-zinc-950 font-bold shadow-sm'
                        : 'border-zinc-300 dark:border-neutral-800 text-zinc-500 dark:text-zinc-400 hover:text-[#cda250] hover:border-[#cda250]/60'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Vehicle Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredFleet.map((car) => (
                  <article
                    key={car.id}
                    onClick={() => setActiveCar(car)}
                    className="group cursor-pointer rounded overflow-hidden border border-zinc-200 dark:border-neutral-900 bg-white dark:bg-neutral-950 hover:border-[#cda250]/60 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-neutral-900">
                      <img
                        src={car.image}
                        alt={car.model}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/70 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 text-[10px] uppercase tracking-[0.3em] text-[#cda250] font-bold px-2 py-0.5 bg-black/70 border border-[#cda250]/30 rounded-sm">
                        {car.category}
                      </span>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-serif text-xl text-zinc-900 dark:text-white font-light tracking-wide">
                        {car.model}
                      </h3>
                      <p className="text-[#cda250] text-[10px] uppercase tracking-[0.2em] font-medium mt-1">
                        {car.tagline}
                      </p>

                      <div className="flex gap-5 mt-4 text-xs text-zinc-500 dark:text-stone-400">
                        <span className="flex items-center gap-1.5">
                          <Users size={14} className="text-[#cda250]" /> {car.specs.passengers} Passengers
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Briefcase size={14} className="text-[#cda250]" /> {car.specs.luggage} Bags
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-zinc-200 dark:border-neutral-900">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveCar(car);
                          }}
                          className="flex-1 px-4 py-3 border border-zinc-300 dark:border-neutral-800 text-zinc-600 dark:text-stone-300 hover:border-[#cda250] hover:text-[#cda250] rounded text-[10px] font-bold uppercase tracking-[0.2em] transition-colors"
                        >
                          View Details
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookNow(car);
                          }}
                          className="flex-1 px-4 py-3 bg-[#cda250] text-zinc-950 hover:brightness-110 rounded text-[10px] font-bold uppercase tracking-[0.2em] transition-all"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Vehicle Detail Modal */}
      {activeCar && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setActiveCar(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeCar.model}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded border border-[#cda250]/20 bg-white dark:bg-zinc-950 shadow-2xl grid grid-cols-1 lg:grid-cols-2"
          >
            <button
              onClick={() => setActiveCar(null)}
              aria-label="Close"
              className="absolute top-3 right-3 z-10 p-2 bg-black/70 hover:bg-black border border-neutral-800 text-stone-300 hover:text-white rounded transition-colors"
            >
              <X size={16} />
            </button>

            <div className="relative bg-neutral-900 aspect-[16/10] lg:aspect-auto lg:min-h-full">
              <img src={activeCar.image} alt={activeCar.model} className="absolute inset-0 w-full h-full object-cover" />
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <div className="space-y-3">
                <span className="inline-block text-[10px] uppercase tracking-[0.3em] text-[#cda250] font-bold px-2 py-0.5 bg-[#cda250]/10 border border-[#cda250]/20 rounded-sm">
                  {activeCar.category}
                </span>
                <h2 className="font-serif text-2xl sm:text-4xl text-zinc-900 dark:text-white font-light tracking-wide leading-tight">
                  {activeCar.model}
                </h2>
                <p className="text-[#cda250] text-xs uppercase tracking-[0.2em] font-medium">{activeCar.tagline}</p>
                <p className="text-zinc-500 dark:text-stone-400 text-sm font-light leading-relaxed">
                  {activeCar.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-zinc-200 dark:border-neutral-900 py-6">
                <Spec icon={Users} label="Capacity" value={`${activeCar.specs.passengers} Passengers`} />
                <Spec icon={Briefcase} label="Luggage" value={`${activeCar.specs.luggage} Bags`} />
                <Spec icon={ShieldCheck} label="Security Specs" value={activeCar.specs.safety} />
                <Spec icon={Sparkles} label="Premium Feature" value={activeCar.specs.comfort} />
              </div>

              <button
                onClick={() => handleBookNow(activeCar)}
                className="w-full relative group/btn overflow-hidden border border-[#cda250]/60 text-zinc-900 dark:text-white hover:text-neutral-950 px-8 py-4 rounded text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-300"
              >
                <span className="absolute inset-0 bg-[#cda250] transform -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500 ease-out z-0" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  Book Now
                  <ArrowRight size={16} className="transform group-hover/btn:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

function Spec({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center space-x-3">
      <div className="p-2.5 bg-zinc-100 dark:bg-neutral-900 rounded">
        <Icon size={16} className="text-[#cda250]" />
      </div>
      <div>
        <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">{label}</span>
        <span className="text-xs font-semibold text-zinc-800 dark:text-stone-200">{value}</span>
      </div>
    </div>
  );
}
