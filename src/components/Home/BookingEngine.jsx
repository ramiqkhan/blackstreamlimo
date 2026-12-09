import React, { useState, useEffect, useRef } from 'react';
// Define your backend API base URL
const API_BASE_URL = 'https://backend-i0k2vyhqi-blackstream.vercel.app';

const BookingEngine = () => {
  const [step, setStep] = useState(1);
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

const [formData, setFormData] = useState({
  tripType: 'hourly',
  duration: '3 Hours (Minimum)',
  orderType: 'Corporate Travel',
  pickupDate: '',
  pickupTime: '',
  pickupType: 'address',
  pickupAddress: '',
  airline: '',
  flightNumber: '',
  dropoffType: 'address',
  dropoffAddress: '',
  stops: [],
  passengerCount: 2,
  selectedVehicle: null,
  firstName: '',
  lastName: '',
  email: '',
  optionalEmail: '',
  phone: '',
  specialInstructions: '',
});
  const [newStop, setNewStop] = useState('');
const [pickupSuggestions, setPickupSuggestions] = useState([]);
const [dropoffSuggestions, setDropoffSuggestions] = useState([]);
const [stopSuggestions, setStopSuggestions] = useState([]);

const [activeAddressField, setActiveAddressField] = useState(null);

const pickupRef = useRef(null);
const dropoffRef = useRef(null);
const stopRef = useRef(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      setLoadingVehicles(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/vehicles`);
        const data = await response.json();
        if (response.ok) {
          const list = data.data || data;
          setVehicles(list);

          // Pre-select a vehicle passed from the fleet page (?vehicle=<id or model>)
          const requested = new URLSearchParams(window.location.search).get('vehicle');
          if (requested) {
            const key = requested.toLowerCase();
            const match = list.find((veh) =>
              [veh._id, veh.id, veh.customId, veh.name, veh.model]
                .some((v) => v && String(v).toLowerCase() === key)
            );
            if (match) {
              setFormData((prev) => ({
                ...prev,
                selectedVehicle: {
                  id: match._id || match.id,
                  name: match.name || match.model,
                  class: match.class || match.category,
                  capacity: String(match.capacity || match.specs?.passengers || '2'),
                  luggage: String(match.luggage || match.specs?.luggage || '2'),
                  image: match.image?.url || match.image || '',
                },
              }));
            }
          }
        } else {
          setErrorMessage(data.message || 'Failed to fetch fleet catalog.');
        }
      } catch (err) {
        console.error('Error fetching vehicles:', err);
        setErrorMessage('Could not connect to server to load vehicles.');
      } finally {
        setLoadingVehicles(false);
      }
    };
    fetchVehicles();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
const searchAddresses = async (query, setSuggestions) => {
  if (!query || query.trim().length < 3) {
    setSuggestions([]);
    return;
  }

  try {
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(
        query
      )}&limit=5&countrycode=US`
    );

    if (!response.ok) {
      throw new Error('Address search failed');
    }

    const data = await response.json();

    setSuggestions(data.features || []);
  } catch (error) {
    console.error('Address autocomplete error:', error);
    setSuggestions([]);
  }
};
const formatAddress = (properties) => {
  const parts = [
    properties.housenumber,
    properties.street,
    properties.city,
    properties.state,
    properties.postcode,
  ].filter(Boolean);

  return parts.join(', ');
};
  const handleAddStop = () => {
    if (!newStop.trim()) return;
    setFormData((prev) => ({
      ...prev,
      stops: [...prev.stops, { address: newStop.trim() }],
    }));
    setNewStop('');
  };

  const handleRemoveStop = (index) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.filter((_, i) => i !== index),
    }));
  };

 const handleSubmitBooking = async (e) => {
  e.preventDefault();

  setSubmitting(true);
  setErrorMessage('');
  setSuccessMessage('');

  try {
    const combinedPickupDateTime =
      formData.pickupDate && formData.pickupTime
        ? `${formData.pickupDate}T${formData.pickupTime}`
        : '';

    const formattedDate = combinedPickupDateTime
      ? new Date(combinedPickupDateTime)
      : null;

    const payload = {
      tripType: formData.tripType,
      duration: formData.duration,
      orderType: formData.orderType,

      pickupDateTime:
        formattedDate && !isNaN(formattedDate.getTime())
          ? formattedDate.toISOString()
          : combinedPickupDateTime,

      pickupType: formData.pickupType,
      pickupAddress: formData.pickupAddress,

      airline: formData.airline || '',
      flightNumber: formData.flightNumber || '',

      dropoffType: formData.dropoffType,
      dropoffAddress: formData.dropoffAddress || '',

      stops: formData.stops,

      passengerCount: Number(formData.passengerCount),

      selectedVehicle: formData.selectedVehicle
        ? {
            id: String(formData.selectedVehicle.id),
            name: String(formData.selectedVehicle.name),
            class: String(formData.selectedVehicle.class),
            capacity: String(formData.selectedVehicle.capacity),
            luggage: String(formData.selectedVehicle.luggage),
            image: String(formData.selectedVehicle.image || ''),
          }
        : null,

      firstName: formData.firstName,
      lastName: formData.lastName,

      email: formData.email,
      optionalEmail: formData.optionalEmail || '',

      phone: formData.phone,

      specialInstructions: formData.specialInstructions || '',
    };

    console.log('BOOKING PAYLOAD:', payload);

    const response = await fetch(`${API_BASE_URL}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        data.error ||
        'Failed to process reservation.'
      );
    }

    const referenceId =
      data.bookingId ||
      data.data?.bookingId ||
      data.id ||
      'N/A';

    setSuccessMessage(
      'Reservation request successfully received. ID: ' + referenceId
    );

    setStep(4);

  } catch (err) {
    console.error('Submission error:', err);

    setErrorMessage(
      err.message ||
      'Something went wrong during submission.'
    );
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5a880] font-sans px-4 py-6 sm:px-6 lg:px-8 flex flex-col items-center">
      <div className="w-full max-w-4xl bg-[#12141c] border border-[#2a2d3d] rounded-2xl p-4 sm:p-8 shadow-2xl">
        
        {/* Progress Header */}
        <div className="flex justify-center items-center mb-8 sm:mb-10 relative">
          <div className="absolute top-1/2 left-1/4 right-1/4 h-[2px] bg-[#2a2d3d] -translate-y-1/2 z-0"></div>
          <div className="flex justify-between w-full sm:w-2/3 relative z-10 px-2 sm:px-0">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm ${
                  step === s || (step === 4 && s === 3)
                    ? 'bg-[#d4af37] text-black shadow-lg shadow-[#d4af37]/30' 
                    : 'bg-[#1a1d29] text-[#787c91] border border-[#2a2d3d]'
                }`}>
                  {s}
                </div>
                <span className="text-[9px] sm:text-[10px] tracking-widest uppercase mt-2 text-[#787c91] text-center">
                  {s === 1 ? 'Trip Details' : s === 2 ? 'Select Vehicle' : 'Passenger Info'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-950/50 border border-red-800 text-red-200 rounded-lg text-sm">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-950/50 border border-emerald-800 text-emerald-200 rounded-lg text-sm">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmitBooking}>
          {/* STEP 1: ITINERARY CONFIGURATION */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif text-[#f3e9dc]">Step 1: Configure Itinerary</h2>
                <p className="text-xs sm:text-sm text-[#8c92ac] mt-1">Provide your pickup schedule, destination coordinates, and cabin specifications.</p>
              </div>

              {/* Trip Type Selector */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Trip Type *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'hourly', label: 'Hourly Service' },
                    { id: 'oneway', label: 'One Way' },
                    { id: 'roundtrip', label: 'Round Trip' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, tripType: t.id })}
                      className={`py-3 px-4 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all ${
                        formData.tripType === t.id
                          ? 'border-[#d4af37] bg-[#d4af37]/10 text-[#d4af37]'
                          : 'border-[#2a2d3d] bg-[#1a1d29] text-[#8c92ac] hover:border-[#4a4f69]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration & Order Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.tripType === 'hourly' && (
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Duration Required *</label>
                    <select
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                    >
                      <option>3 Hours (Minimum)</option>
                      <option>4 Hours</option>
                      <option>6 Hours</option>
                      <option>8 Hours</option>
                      <option>12 Hours</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Order Type *</label>
                  <select
                    name="orderType"
                    value={formData.orderType}
                    onChange={handleChange}
                    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                  >
                    <option>Corporate Travel</option>
                    <option>Airport Transfer</option>
                    <option>Private Event</option>
                    <option>Hourly Disposal</option>
                  </select>
                </div>
              </div>

              {/* Date & Time */}
          <div>
  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">
    Pick-up Date *
  </label>

  <input
  type="date"
  name="pickupDate"
  value={formData.pickupDate}
  onChange={handleChange}
  onClick={(e) => {
    if (e.target.showPicker) {
      e.target.showPicker();
    }
  }}
  className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none cursor-pointer"
  required
/>
</div>

<div>
  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">
    Pick-up Time *
  </label>

  <input
  type="time"
  name="pickupTime"
  value={formData.pickupTime}
  onChange={handleChange}
  onClick={(e) => {
    if (e.target.showPicker) {
      e.target.showPicker();
    }
  }}
  className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none cursor-pointer"
  required
/>
</div>

              {/* Pickup Location & Type */}
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                  <label className="text-xs uppercase tracking-wider text-[#f3e9dc] font-bold">Pick-up Location *</label>
                  <div className="flex bg-[#1a1d29] rounded-md p-0.5 border border-[#2a2d3d]">
                    {['address', 'airport'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, pickupType: type })}
                        className={`px-3 py-1 rounded text-[10px] uppercase font-bold tracking-wider ${
                          formData.pickupType === type ? 'bg-[#d4af37] text-black' : 'text-[#8c92ac]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
            <div className="relative" ref={pickupRef}>
  <input
    type="text"
    name="pickupAddress"
    placeholder="Enter Pick-Up Location"
    value={formData.pickupAddress}
    onChange={(e) => {
      handleChange(e);
      setActiveAddressField('pickup');

      searchAddresses(
        e.target.value,
        setPickupSuggestions
      );
    }}
    onFocus={() => {
      setActiveAddressField('pickup');

      if (formData.pickupAddress.trim().length >= 3) {
        searchAddresses(
          formData.pickupAddress,
          setPickupSuggestions
        );
      }
    }}
    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none placeholder-[#4a4f69]"
    required
  />

  {activeAddressField === 'pickup' &&
    pickupSuggestions.length > 0 && (
      <div className="absolute z-50 left-0 right-0 mt-2 bg-[#1a1d29] border border-[#2a2d3d] rounded-lg shadow-2xl overflow-hidden">

        {pickupSuggestions.map((suggestion, index) => {
          const properties = suggestion.properties;

          return (
            <button
              key={`${properties.osm_id}-${index}`}
              type="button"
              onClick={() => {
                const selectedAddress =
                  formatAddress(properties);

                setFormData((prev) => ({
                  ...prev,
                  pickupAddress: selectedAddress,
                }));

                setPickupSuggestions([]);
                setActiveAddressField(null);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#242735] border-b border-[#2a2d3d] last:border-b-0 transition-colors"
            >
              <div className="text-sm text-[#f3e9dc]">
                {formatAddress(properties)}
              </div>

              {properties.name && (
                <div className="text-xs text-[#8c92ac] mt-1">
                  {properties.name}
                </div>
              )}
            </button>
          );
        })}

      </div>
    )}
</div>
                {formData.pickupType === 'airport' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    <input
                      type="text"
                      name="airline"
                      placeholder="Airline Name (e.g. Emirates)"
                      value={formData.airline}
                      onChange={handleChange}
                      className="bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm outline-none"
                    />
                    <input
                      type="text"
                      name="flightNumber"
                      placeholder="Flight Number (e.g. EK202)"
                      value={formData.flightNumber}
                      onChange={handleChange}
                      className="bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Dropoff Location & Type */}
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                  <label className="text-xs uppercase tracking-wider text-[#f3e9dc] font-bold">Drop-off Location</label>
                  <div className="flex bg-[#1a1d29] rounded-md p-0.5 border border-[#2a2d3d]">
                    {['address', 'airport'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, dropoffType: type })}
                        className={`px-3 py-1 rounded text-[10px] uppercase font-bold tracking-wider ${
                          formData.dropoffType === type ? 'bg-[#d4af37] text-black' : 'text-[#f3e9dc]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
             <div className="relative" ref={dropoffRef}>
  <input
    type="text"
    name="dropoffAddress"
    placeholder="Enter Destination Location (Optional for Hourly)"
    value={formData.dropoffAddress}
    onChange={(e) => {
      handleChange(e);
      setActiveAddressField('dropoff');

      searchAddresses(
        e.target.value,
        setDropoffSuggestions
      );
    }}
    onFocus={() => {
      setActiveAddressField('dropoff');

      if (formData.dropoffAddress.trim().length >= 3) {
        searchAddresses(
          formData.dropoffAddress,
          setDropoffSuggestions
        );
      }
    }}
    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none placeholder-[#4a4f69]"
  />

  {activeAddressField === 'dropoff' &&
    dropoffSuggestions.length > 0 && (
      <div className="absolute z-50 left-0 right-0 mt-2 bg-[#1a1d29] border border-[#2a2d3d] rounded-lg shadow-2xl overflow-hidden">

        {dropoffSuggestions.map((suggestion, index) => {
          const properties = suggestion.properties;

          return (
            <button
              key={`${properties.osm_id}-${index}`}
              type="button"
              onClick={() => {
                const selectedAddress =
                  formatAddress(properties);

                setFormData((prev) => ({
                  ...prev,
                  dropoffAddress: selectedAddress,
                }));

                setDropoffSuggestions([]);
                setActiveAddressField(null);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#242735] border-b border-[#2a2d3d] last:border-b-0 transition-colors"
            >
              <div className="text-sm text-[#f3e9dc]">
                {formatAddress(properties)}
              </div>

              {properties.name && (
                <div className="text-xs text-[#8c92ac] mt-1">
                  {properties.name}
                </div>
              )}
            </button>
          );
        })}

      </div>
    )}
</div>
              </div>

              {/* Intermediate Stops */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Intermediate Stops</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Add a stop address"
                    value={newStop}
                    onChange={(e) => setNewStop(e.target.value)}
                    className="flex-1 bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm outline-none placeholder-[#4a4f69]"
                  />
                  <button
                    type="button"
                    onClick={handleAddStop}
                    className="px-4 py-3 bg-[#1a1d29] border border-[#2a2d3d] rounded-lg text-xs font-semibold text-[#d4af37] hover:border-[#d4af37] text-center"
                  >
                    + Add Stop
                  </button>
                </div>
                {formData.stops.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {formData.stops.map((stop, idx) => (
                      <li key={idx} className="flex justify-between items-center bg-[#1a1d29] border border-[#2a2d3d] p-2.5 rounded-lg text-sm text-[#f3e9dc]">
                        <span className="truncate pr-2">{stop.address}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStop(idx)}
                          className="text-red-400 text-xs hover:underline shrink-0"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Passenger Count */}
              <div className="flex justify-between items-center bg-[#1a1d29] border border-[#2a2d3d] p-4 rounded-lg">
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#f3e9dc] font-bold block">Passenger Count *</span>
                  <span className="text-[11px] text-[#5a5f78]">Select total passengers traveling</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, passengerCount: Math.max(1, prev.passengerCount - 1) }))}
                    className="w-9 h-9 rounded-lg bg-[#12141c] border border-[#2a2d3d] text-[#f3e9dc] flex items-center justify-center font-bold hover:border-[#d4af37]"
                  >
                    -
                  </button>
                  <span className="text-lg font-bold text-[#f3e9dc] w-4 text-center">{formData.passengerCount}</span>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, passengerCount: prev.passengerCount + 1 }))}
                    className="w-9 h-9 rounded-lg bg-[#12141c] border border-[#2a2d3d] text-[#f3e9dc] flex items-center justify-center font-bold hover:border-[#d4af37]"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Next Step Button */}
              <div className="flex justify-end pt-4">
                <button
                  type="button"
                onClick={() => {
  if (
    !formData.pickupDate ||
    !formData.pickupTime ||
    !formData.pickupAddress
  ) {
    setErrorMessage('Please fill in all required itinerary fields.');
    return;
  }

  setErrorMessage('');
  setStep(2);
}}
                  className="w-full sm:w-auto bg-gradient-to-r from-[#d4af37] to-[#aa8c2c] text-black font-bold uppercase tracking-wider text-xs px-8 py-4 rounded-xl shadow-lg hover:brightness-110 transition-all text-center"
                >
                  Select Vehicle &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: VEHICLE SELECTION */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif text-[#f3e9dc]">Step 2: Choose Your Fleet</h2>
                  <p className="text-xs sm:text-sm text-[#8c92ac] mt-1">Select a curated premium configuration tailored to passenger volume and safety.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs uppercase tracking-wider text-[#8c92ac] hover:text-[#d4af37]"
                >
                  &larr; Back
                </button>
              </div>

              {loadingVehicles ? (
                <p className="text-center py-12 text-[#8c92ac]">Loading fleet catalog...</p>
              ) : vehicles.length === 0 ? (
                <p className="text-center py-12 text-red-400">No vehicles found in database. Please seed your backend.</p>
              ) : (
                <div className="space-y-4">
                  {vehicles.map((veh) => {
                    const vehId = veh._id || veh.id;
                    const isSelected = formData.selectedVehicle?.id === vehId;
                    const imageUrl = veh.image?.url || veh.image;
                    const vehicleName = veh.name || veh.model;
                    const vehicleClass = veh.class || veh.category;
                    const vehicleCapacity = veh.capacity || veh.specs?.passengers || '2';
                    const vehicleLuggage = veh.luggage || veh.specs?.luggage || '2';

                    return (
                      <div
                        key={vehId}
                        onClick={() => setFormData({ 
                          ...formData, 
                          selectedVehicle: {
                            id: vehId,
                            name: vehicleName,
                            class: vehicleClass,
                            capacity: String(vehicleCapacity),
                            luggage: String(vehicleLuggage),
                            image: imageUrl || ''
                          } 
                        })}
                        className={`bg-[#1a1d29] border rounded-xl p-4 sm:p-5 cursor-pointer transition-all flex flex-col md:flex-row items-center gap-6 ${
                          isSelected ? 'border-[#d4af37] shadow-lg shadow-[#d4af37]/10 bg-[#1d2030]' : 'border-[#2a2d3d] hover:border-[#4a4f69]'
                        }`}
                      >
                        {imageUrl && (
                          <img src={imageUrl} alt={vehicleName} className="w-full md:w-56 h-32 object-cover rounded-lg border border-[#2a2d3d]" />
                        )}
                        <div className="flex-1 w-full">
                          <h3 className="text-lg font-serif font-bold text-[#f3e9dc]">{vehicleName}</h3>
                          <p className="text-xs text-[#8c92ac] mt-0.5">{vehicleClass}</p>
                          <div className="flex gap-4 mt-3 text-xs text-[#8c92ac]">
                            <span>👥 {vehicleCapacity} Passengers</span>
                            <span>🧳 {vehicleLuggage} Bags</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto bg-[#1a1d29] border border-[#2a2d3d] text-[#8c92ac] px-6 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold hover:border-[#d4af37] text-center"
                >
                  Adjust Itinerary
                </button>
                <button
                  type="button"
                  disabled={!formData.selectedVehicle}
                  onClick={() => {
                    if (!formData.selectedVehicle) {
                      setErrorMessage('Please choose a vehicle configuration.');
                      return;
                    }
                    setErrorMessage('');
                    setStep(3);
                  }}
                  className={`w-full sm:w-auto px-8 py-4 rounded-xl text-xs uppercase tracking-wider font-bold shadow-lg transition-all text-center ${
                    formData.selectedVehicle
                      ? 'bg-gradient-to-r from-[#d4af37] to-[#aa8c2c] text-black hover:brightness-110'
                      : 'bg-[#1a1d29] border border-[#2a2d3d] text-[#4a4f69] cursor-not-allowed'
                  }`}
                >
                  Passenger Details &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PASSENGER INFO & CHECKOUT */}
          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif text-[#f3e9dc]">Step 3: Account & Passenger Checkout</h2>
                    <p className="text-xs sm:text-sm text-[#8c92ac] mt-1">Input your communication channels. Chauffeur route logs and invoice receipts are routed here.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs uppercase tracking-wider text-[#8c92ac] hover:text-[#d4af37]"
                  >
                    &larr; Back
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Primary Email *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="john.doe@corporate.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Alternative / Assistant Email</label>
                  <input
                    type="email"
                    name="optionalEmail"
                    placeholder="assistant@corporate.com (Optional)"
                    value={formData.optionalEmail}
                    onChange={handleChange}
                    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#f3e9dc] mb-2 font-bold">Special Ride Instructions</label>
                  <textarea
                    name="specialInstructions"
                    rows="3"
                    placeholder="Let our chauffeur know of any dynamic requests, luggage parameters, or routing adjustments..."
                    value={formData.specialInstructions}
                    onChange={handleChange}
                    className="w-full bg-[#1a1d29] border border-[#2a2d3d] rounded-lg p-3 text-[#f3e9dc] text-sm focus:border-[#d4af37] outline-none"
                  ></textarea>
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full sm:w-auto bg-[#1a1d29] border border-[#2a2d3d] text-[#8c92ac] px-6 py-3 rounded-xl text-xs uppercase tracking-wider font-semibold hover:border-[#d4af37] text-center"
                  >
                    Fleet Catalog
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto bg-gradient-to-r from-[#d4af37] to-[#aa8c2c] text-black font-bold uppercase tracking-wider text-xs px-8 py-4 rounded-xl shadow-lg hover:brightness-110 transition-all disabled:opacity-50 text-center"
                  >
                    {submitting ? 'Processing Request...' : 'Request Booking →'}
                  </button>
                </div>
              </div>

              {/* Safeguards Sidebar */}
              <div className="space-y-4 pt-4 lg:pt-0">
                <div className="bg-[#1a1d29] border border-[#2a2d3d] rounded-xl p-5 space-y-4">
                  <div className="flex gap-3">
                    <span className="text-[#d4af37] text-xl shrink-0">🛡️</span>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#f3e9dc]">All-Inclusive Luxury</h4>
                      <p className="text-xs text-[#8c92ac] mt-1 leading-relaxed">Dynamic fuel charges, chauffeur gratuity, and local processing tolls are pre-configured into your service plan.</p>
                    </div>
                  </div>
                  <hr className="border-[#2a2d3d]" />
                  <div className="flex gap-3">
                    <span className="text-[#d4af37] text-xl shrink-0">🔒</span>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#f3e9dc]">Free Reservation Safeguards</h4>
                      <p className="text-xs text-[#8c92ac] mt-1 leading-relaxed">Cancel your arrangement up to 24 hours prior to departure for zero premium adjustments.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMATION SUCCESS */}
          {step === 4 && (
            <div className="text-center py-16 space-y-6">
              <div className="w-20 h-20 bg-[#d4af37]/10 border border-[#d4af37] text-[#d4af37] rounded-full flex items-center justify-center text-3xl mx-auto">
                ✓
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif text-[#f3e9dc]">Arrangement Confirmed</h2>
              <p className="text-sm text-[#8c92ac] max-w-md mx-auto px-4">
                Your reservation request has been registered successfully. A dispatch confirmation email has been routed to your contact inbox.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setSuccessMessage('');
                  setFormData({
                    tripType: 'hourly',
                    duration: '3 Hours (Minimum)',
                    orderType: 'Corporate Travel',
pickupDate: '',
pickupTime: '',
                    pickupType: 'address',
                    pickupAddress: '',
                    airline: '',
                    flightNumber: '',
                    dropoffType: 'address',
                    dropoffAddress: '',
                    stops: [],
                    passengerCount: 2,
                    selectedVehicle: null,
                    firstName: '',
                    lastName: '',
                    email: '',
                    optionalEmail: '',
                    phone: '',
                    specialInstructions: '',
                  });
                }}
                className="bg-gradient-to-r from-[#d4af37] to-[#aa8c2c] text-black font-bold uppercase tracking-wider text-xs px-8 py-4 rounded-xl shadow-lg hover:brightness-110 transition-all"
              >
                Book Another Trip
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default BookingEngine;