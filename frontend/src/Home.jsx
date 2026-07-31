import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import SearchInterface from './SearchInterface';
import FilterBar from './FilterBar';
import { API_URL } from './config';

const deriveCountries = (data) => [...new Set(data.map(l => l.country).filter(Boolean))].sort();

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlCountry = searchParams.get('country') || '';
  const urlMinPrice = searchParams.get('minPrice') || '';
  const urlMaxPrice = searchParams.get('maxPrice') || '';
  const hasFilters = !!(urlCategory || urlCountry || urlMinPrice || urlMaxPrice);

  const [listings, setListings] = useState([]);
  const [allCountries, setAllCountries] = useState([]);
  const [searchIntent, setSearchIntent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAllListings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/listings`);
      setListings(res.data.data);
      setSearchIntent(null);
      setAllCountries(deriveCountries(res.data.data));
    } catch (err) {
      console.error("Failed to fetch listings:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilteredListings = async (filters) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/listings`, { params: filters });
      setListings(res.data.data);
      setSearchIntent(null);
    } catch (err) {
      console.error("Failed to fetch filtered listings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlQuery) return; // SearchInterface's own mount effect handles this

    if (hasFilters) {
      fetchFilteredListings({ category: urlCategory, country: urlCountry, minPrice: urlMinPrice, maxPrice: urlMaxPrice });
      axios.get(`${API_URL}/listings`).then(res => setAllCountries(deriveCountries(res.data.data))).catch(() => {});
    } else {
      fetchAllListings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchResults = (data, aiParsed, queryText) => {
    setListings(data);
    setSearchIntent(aiParsed);
    setLoading(false);
    setSearchParams(queryText ? { q: queryText } : {});
  };

  const handleFilter = (filters) => {
    const cleaned = {};
    if (filters.category) cleaned.category = filters.category;
    if (filters.country) cleaned.country = filters.country;
    if (filters.minPrice) cleaned.minPrice = filters.minPrice;
    if (filters.maxPrice) cleaned.maxPrice = filters.maxPrice;

    setSearchParams(cleaned);
    if (Object.keys(cleaned).length === 0) {
      fetchAllListings();
    } else {
      fetchFilteredListings(cleaned);
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      <style>{`
        @keyframes zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        .animate-zoom { animation: zoom 25s infinite alternate ease-in-out; }
      `}</style>

      <div className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center animate-zoom"
          style={{
            backgroundImage: "url('https://plus.unsplash.com/premium_photo-1687862745559-d6019959d481?q=80&w=1740&auto=format&fit=crop')",
          }}
        />
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center pt-24 w-full">
        <div className="w-full flex flex-col items-center justify-center text-white px-4 mb-10">
          <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight text-center drop-shadow-2xl">
            Find your sanctuary
          </h1>

          <SearchInterface onSearchResults={handleSearchResults} initialQuery={urlQuery} />

          <FilterBar
            onFilter={handleFilter}
            countries={allCountries}
            initialFilters={{ category: urlCategory, country: urlCountry, minPrice: urlMinPrice, maxPrice: urlMaxPrice }}
          />

          {searchIntent && (
            <div className="text-center text-gray-300 mt-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              Searching for: {Object.entries(searchIntent).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join('/') : v}`).join(', ')}
            </div>
          )}
          {hasFilters && !searchIntent && (
            <div className="text-center text-gray-300 mt-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              Filtering by: {[urlCategory && `Category: ${urlCategory}`, urlCountry && `Country: ${urlCountry}`, urlMinPrice && `Min ₹${urlMinPrice}`, urlMaxPrice && `Max ₹${urlMaxPrice}`].filter(Boolean).join(', ')}
            </div>
          )}
        </div>

        <div className="max-w-7xl mx-auto w-full px-8 pb-24">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <h2 className="text-2xl text-gray-300 animate-pulse">Loading villas...</h2>
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <h2 className="text-3xl font-bold text-white mb-2">
                {urlQuery || hasFilters ? "No villas match your criteria" : "No villas available"}
              </h2>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {listings.map(l => (
                <Link
                  key={l._id}
                  to={`/listings/${l._id}`}
                  className="block group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 rounded-2xl border border-white/20 p-3 bg-white/10 backdrop-blur-md"
                >
                  <div className="overflow-hidden rounded-xl mb-4">
                    <img
                      src={l.image?.url}
                      className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                      alt={l.title}
                    />
                  </div>
                  <div className="px-2 pb-2">
                    <h3 className="font-bold text-xl text-white truncate">{l.title}</h3>
                    <p className="text-sm text-gray-300 mb-2">{l.location}, {l.country}</p>
                    <p className="text-lg text-white mt-2">
                      <span className="font-bold">₹{l.price?.toLocaleString()}</span>
                      <span className="text-sm font-light text-gray-300 ml-1">night</span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
