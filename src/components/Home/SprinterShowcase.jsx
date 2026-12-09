import React, { useState, useMemo, useEffect } from 'react';
import { Users, Briefcase, ShieldCheck, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ScalingFleetShowcase() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fleetData, setFleetData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Fetch vehicles from the deployed backend API on mount
  useEffect(() => {
    fetch('https://backend-i0k2vyhqi-blackstream.vercel.app/api/vehicles')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch fleet collection (Status: ${res.status})`);
        }
        return res.json();
      })
      .then((result) => {
        // Extract the array correctly from result.data or fallback safely
        const rawVehicles = Array.isArray(result) ? result : (result.data || []);

        // Map backend schema fields to match component expectations safely
        const formattedData = rawVehicles.map((item) => ({
          id: item._id || item.id || item.customId,
          category: item.category || 'Sedans',
          model: item.model || 'Luxury Vehicle',
          tagline: item.tagline || 'Excellence in Motion',
          description: item.description || 'Experience ultimate comfort and premier luxury performance.',
          specs: {
            passengers: item.specs?.passengers || '3 Pax',
            luggage: item.specs?.luggage || '3 Bags',
            safety: item.specs?.safety || 'Standard',
            comfort: item.specs?.comfort || 'Luxury',
          },
          image: item.image?.url || item.image || ''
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

  // Dynamically extract unique categories from actual database items, keeping 'All' first
  const categories = useMemo(() => {
    const uniqueCats = Array.from(new Set(fleetData.map((car) => car.category)));
    return ['All', ...uniqueCats];
  }, [fleetData]);

  // Dynamically filter Fleet list based on Selected Category
  const filteredFleet = useMemo(() => {
    if (selectedCategory === 'All') return fleetData;
    return fleetData.filter((car) => car.category === selectedCategory);
  }, [selectedCategory, fleetData]);

  // Reset index safely when category changes or filtered list updates
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCategory]);

  // Current active car from the filtered slice
  const activeCar = filteredFleet[currentIndex] || fleetData[0];

  // Paginated slider controllers
  const handleNext = () => {
    if (filteredFleet.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredFleet.length);
  };

  const handlePrev = () => {
    if (filteredFleet.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredFleet.length) % filteredFleet.length);
  };

  if (loading) {
    return (
      <section className="relative overflow-hidden border-t border-b border-[#cda250]/20 bg-gradient-to-b from-zinc-100 via-white to-zinc-100 dark:from-zinc-900 dark:via-black dark:to-zinc-900 py-24 text-zinc-800 dark:text-stone-100 transition-all duration-300 flex justify-center items-center min-h-[500px]">
        <div className="text-[#cda250] font-serif tracking-widest uppercase text-sm animate-pulse">Loading Fleet Collection...</div>
      </section>
    );
  }

  if (errorMessage || fleetData.length === 0) {
    return (
      <section className="relative overflow-hidden border-t border-b border-[#cda250]/20 bg-gradient-to-b from-zinc-100 via-white to-zinc-100 dark:from-zinc-900 dark:via-black dark:to-zinc-900 py-24 text-zinc-800 dark:text-stone-100 transition-all duration-300 flex justify-center items-center min-h-[500px]">
        <div className="text-stone-400 font-serif tracking-widest uppercase text-sm text-center px-4">
          {errorMessage || 'No vehicles found in collection.'}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border-t border-b border-[#cda250]/20 bg-gradient-to-b from-zinc-100 via-white to-zinc-100 dark:from-zinc-900 dark:via-black dark:to-zinc-900 py-24 text-zinc-800 dark:text-stone-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header and Filter Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 md:mb-16">
          <div>
            <span className="text-xs uppercase tracking-[0.4em] text-[#cda250] font-semibold block mb-3">
              Elite Luxury Fleet
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light tracking-tight leading-tight uppercase">
              The <span className="font-semibold italic text-[#cda250] normal-case">Blackstream</span> Collection
            </h2>
          </div>

          {/* Dynamic Luxury Fleet Filtering Tabs */}
          <div className="flex flex-wrap gap-2 bg-neutral-900/40 p-1.5 rounded border border-neutral-900 self-start">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded ${
                  selectedCategory === cat
                    ? 'bg-[#cda250] text-zinc-950 font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Display Board */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* LEFT: Information & Specifications Panel */}
          <div className="lg:col-span-5 space-y-8 order-2 lg:order-1">
            
            {/* Header / Brand info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#cda250] font-bold px-2 py-0.5 bg-[#cda250]/10 border border-[#cda250]/20 rounded-sm">
                  {activeCar?.category}
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-4xl text-white font-light tracking-wide leading-tight">
                {activeCar?.model}
              </h3>
              <p className="text-[#cda250] text-xs uppercase tracking-[0.2em] font-medium">
                {activeCar?.tagline}
              </p>
              <p className="text-stone-400 text-xs sm:text-sm font-light leading-relaxed">
                {activeCar?.description}
              </p>
            </div>

            {/* Performance/Utility Specs Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-b border-neutral-900 py-6">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-neutral-900 rounded">
                  <Users size={16} className="text-[#cda250]" />
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">Capacity</span>
                  <span className="text-xs font-semibold text-stone-200">{activeCar?.specs?.passengers}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-neutral-900 rounded">
                  <Briefcase size={16} className="text-[#cda250]" />
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">Luggage</span>
                  <span className="text-xs font-semibold text-stone-200">{activeCar?.specs?.luggage}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-neutral-900 rounded">
                  <ShieldCheck size={16} className="text-[#cda250]" />
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">Security Specs</span>
                  <span className="text-xs font-semibold text-stone-200">{activeCar?.specs?.safety}</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-neutral-900 rounded">
                  <Sparkles size={16} className="text-[#cda250]" />
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 block">Premium Feature</span>
                  <span className="text-xs font-semibold text-stone-200">{activeCar?.specs?.comfort}</span>
                </div>
              </div>
            </div>

            {/* Navigation Buttons and Booking Integration */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <a
                href={`/book?vehicle=${encodeURIComponent(activeCar?.model?.toLowerCase() || '')}`}
                className="w-full sm:w-auto relative group/btn overflow-hidden border border-[#cda250]/60 text-white hover:text-neutral-950 px-8 py-4 rounded text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-300 flex items-center justify-center space-x-3"
              >
                <span className="absolute inset-0 bg-[#cda250] transform -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500 ease-out z-0" />
                <span className="relative z-10 flex items-center space-x-3">
                  <span>Reserve {activeCar?.category ? activeCar.category.slice(0, -1) : 'Vehicle'}</span>
                  <svg className="w-4 h-4 transform group-hover/btn:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </a>

              {/* Paginated Navigation HUD */}
              <div className="flex items-center space-x-4 self-center sm:ml-auto">
                <button
                  onClick={handlePrev}
                  className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-stone-400 hover:text-white rounded transition-all duration-300"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-mono text-stone-500">
                  {currentIndex + 1} <span className="text-neutral-700">/</span> {filteredFleet.length}
                </span>
                <button
                  onClick={handleNext}
                  className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-700 text-stone-400 hover:text-white rounded transition-all duration-300"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT: High-Impact Visual Frame Deck */}
          <div className="lg:col-span-7 flex flex-col justify-center order-1 lg:order-2">
            
            {/* Visual Canvas */}
            <div className="relative group/stage rounded overflow-hidden aspect-[16/10] bg-neutral-900 border border-neutral-900 shadow-2xl shadow-black">
              <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur-sm px-3 py-1.5 rounded border border-neutral-800 text-[10px] font-mono tracking-wider text-[#cda250]">
                MODEL: {currentIndex + 1} of {filteredFleet.length} ({selectedCategory})
              </div>

              <img
                key={activeCar?.id}
                src={activeCar?.image}
                alt={activeCar?.model}
                className="w-full h-full object-cover transition-transform duration-1000 ease-out scale-100 group-hover/stage:scale-105"
              />
              
              {/* Ground Shadow & Atmospheric fade */}
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-80" />
            </div>

            {/* Quick Horizontal Scroll Track of the Active Category's Vehicles */}
            <div className="mt-6 flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-neutral-800">
              {filteredFleet.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex-shrink-0 relative w-32 aspect-[16/10] rounded overflow-hidden transition-all duration-300 border-2 ${
                    currentIndex === idx 
                      ? 'border-[#cda250] opacity-100 scale-95' 
                      : 'border-transparent opacity-40 hover:opacity-100'
                  }`}
                >
                  <img src={item.image} alt={item.model} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/25" />
                  <div className="absolute bottom-1 left-2 text-[8px] font-mono text-white truncate max-w-[90%]">
                    {item.model.split(' ').slice(-1)[0]}
                  </div>
                </button>
              ))}
            </div>

          </div>
          
        </div>

      </div>
    </section>
  );
}