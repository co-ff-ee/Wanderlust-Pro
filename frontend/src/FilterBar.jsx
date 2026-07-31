import { useState } from 'react';

const CATEGORIES = ["Beachfront", "Mountain", "City", "Lakefront", "Cabin", "Ski-in/out", "Countryside", "Forest", "Desert", "Mansion"];

const FilterBar = ({ onFilter, countries, initialFilters = {} }) => {
  const [category, setCategory] = useState(initialFilters.category || "");
  const [country, setCountry] = useState(initialFilters.country || "");
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || "");

  const applyFilters = () => {
    onFilter({ category, country, minPrice, maxPrice });
  };

  const clearFilters = () => {
    setCategory(""); setCountry(""); setMinPrice(""); setMaxPrice("");
    onFilter({});
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 mb-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 max-w-4xl mx-auto">
      <select value={category} onChange={e => setCategory(e.target.value)} className="bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-rose-500">
        <option value="" className="bg-zinc-900">All Categories</option>
        {CATEGORIES.map(c => <option key={c} value={c} className="bg-zinc-900">{c}</option>)}
      </select>

      <select value={country} onChange={e => setCountry(e.target.value)} className="bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-rose-500">
        <option value="" className="bg-zinc-900">All Countries</option>
        {countries.map(c => <option key={c} value={c} className="bg-zinc-900">{c}</option>)}
      </select>

      <input type="number" placeholder="Min ₹" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="w-24 bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-rose-500" />
      <input type="number" placeholder="Max ₹" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="w-24 bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-rose-500" />

      <button onClick={applyFilters} className="bg-rose-500 text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-rose-600 transition">Apply</button>
      <button onClick={clearFilters} className="text-gray-400 hover:text-white text-sm px-3 py-2 transition">Clear</button>
    </div>
  );
};

export default FilterBar;