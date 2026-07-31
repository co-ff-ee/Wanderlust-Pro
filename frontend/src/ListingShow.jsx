import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import toast from 'react-hot-toast';
import BookingWidget from './BookingWidget';
import { API_URL } from './config';

const StarRating = ({ rating, setRating, readOnly = false }) => (
  <div className="flex space-x-1 mb-4">
    {[1, 2, 3, 4, 5].map((star) => (
      <button key={star} type="button" disabled={readOnly} onClick={() => !readOnly && setRating(star)}
        className={`text-2xl drop-shadow-md ${star <= rating ? 'text-yellow-400' : 'text-gray-500/50'}`}>★</button>
    ))}
  </div>
);

const ListingShow = ({ user, onListingDeleted }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [review, setReview] = useState({ rating: 0, comment: '' });
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const mapContainer = useRef(null);
  const map = useRef(null);
  const MAP_TOKEN = import.meta.env.VITE_MAP_TOKEN;
  const markerRef = useRef(null);

  useEffect(() => {
    axios.get(`${API_URL}/listings/${id}`).then(res => setListing(res.data.data));
    setSummary(null);
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/listings/${id}/reviews`, { review }, { withCredentials: true });
      toast.success("Review posted successfully!");

      const res = await axios.get(`${API_URL}/listings/${id}`);
      setListing(res.data.data);
      setReview({ rating: 0, comment: '' });
      setSummary(null); // stale after a new review comes in
    } catch (err) {
      toast.error("Failed to post review.");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await axios.delete(`${API_URL}/listings/${id}/reviews/${reviewId}`, { withCredentials: true });
      toast.success("Review deleted!");

      setListing(prev => ({
        ...prev,
        reviews: prev.reviews.filter(rev => rev._id !== reviewId)
      }));
      setSummary(null);
    } catch (err) {
      toast.error("Error deleting review.");
    }
  };

  const handleDeleteListing = async () => {
    try {
      await axios.delete(`${API_URL}/listings/${id}`, { withCredentials: true });
      toast.success("Listing deleted successfully!");
      if (onListingDeleted) await onListingDeleted();
      navigate('/');
    } catch (err) {
      console.log(err);
      toast.error("Failed to delete listing.");
    }
  };

  const handleSummarize = async () => {
    setSummarizing(true);
    try {
      const res = await axios.post(`${API_URL}/listings/${id}/summarize-reviews`);
      setSummary(res.data.summary);
    } catch (err) {
      toast.error("Couldn't summarize reviews right now.");
    } finally {
      setSummarizing(false);
    }
  };

  // Effect A: create the map once, clean up on unmount
  useEffect(() => {
    if (!MAP_TOKEN) return;
    mapboxgl.accessToken = MAP_TOKEN;

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
        markerRef.current = null;
      }
    };
  }, [MAP_TOKEN]);

  // Effect B: initialize (first time) or fly to new coords when listing changes
  useEffect(() => {
    if (!listing?.geometry?.coordinates || !MAP_TOKEN) return;
    const coords = listing.geometry.coordinates;

    if (map.current) {
      map.current.flyTo({ center: coords, zoom: 9 });
      if (markerRef.current) markerRef.current.setLngLat(coords);
      return;
    }

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      center: coords,
      zoom: 9
    });

    markerRef.current = new mapboxgl.Marker({ color: '#f43f5e' })
      .setLngLat(coords)
      .addTo(map.current);
  }, [listing, MAP_TOKEN]);

  if (!listing) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="text-rose-500 text-xl font-bold animate-pulse">Loading Sanctuary...</div>
    </div>
  );

  return (
    <div className="min-h-screen relative font-sans text-gray-200 py-10">

      <div
        className="fixed inset-0 bg-cover bg-center z-[-2]"
        style={{ backgroundImage: `url(${listing.image?.url})` }}
      />
      <div className="fixed inset-0 bg-black/80 backdrop-blur-3xl z-[-1]" />

      <div className="max-w-4xl mx-auto p-6 md:p-10 relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl shadow-2xl">

        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white text-sm mb-6 flex items-center gap-2 transition"
        >
          ← Back to results
        </button>

        <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 tracking-tight">{listing.title}</h1>

        <p className="text-sm md:text-base text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          {listing.location}, {listing.country}
        </p>

        <div className="flex flex-wrap gap-3 mb-8">
          <span className="bg-white/10 px-4 py-2 rounded-full text-sm font-medium text-gray-200 backdrop-blur-sm border border-white/10 flex items-center gap-2">
            <span className="text-rose-400">❖</span> {listing.category || 'Villa'}
          </span>
          <span className="bg-white/10 px-4 py-2 rounded-full text-sm font-medium text-gray-200 backdrop-blur-sm border border-white/10 flex items-center gap-2">
            <span className="text-rose-400">👥</span> Up to {listing.maxGuests || 1} guests
          </span>
        </div>

        <img src={listing.image?.url} className="w-full h-[400px] object-cover rounded-2xl shadow-xl mb-10 border border-white/10" alt={listing.title} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          <div className="md:col-span-2 space-y-8">
            <p className="text-gray-300 text-lg font-medium border-b border-white/10 pb-4">
              Hosted by <span className="text-rose-400 font-bold">{listing.owner?.username || "Unknown"}</span>
            </p>

            <p className="text-gray-300 leading-relaxed font-light whitespace-pre-wrap">{listing.description}</p>

            {listing.amenities && listing.amenities.length > 0 && (
              <div className="pt-6">
                <h3 className="text-xl font-bold mb-5 text-white">What this place offers</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  {listing.amenities.map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-gray-300 bg-black/20 p-3 rounded-xl border border-white/5">
                      <span className="text-rose-500 font-bold">✓</span> {amenity}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-black/30 p-6 rounded-2xl border border-white/10 shadow-lg sticky top-24">
              <p className="text-4xl font-bold text-white mb-2">₹{listing.price?.toLocaleString()}
                <span className="text-lg font-normal text-gray-400"> / night</span>
              </p>
              <div className="w-full h-px bg-white/10 my-6"></div>

              {user && user._id === listing.owner?._id ? (
                <div className="flex flex-col space-y-3">
                  <button onClick={() => navigate(`/listings/${listing._id}/edit`)} className="w-full bg-white/10 text-white px-6 py-3 rounded-xl font-medium hover:bg-white/20 transition backdrop-blur-sm border border-white/10">
                    Edit Property
                  </button>
                  <button onClick={handleDeleteListing} className="w-full bg-rose-500/80 text-white px-6 py-3 rounded-xl font-medium hover:bg-rose-600 transition shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                    Delete Property
                  </button>
                </div>
              ) : (
                <BookingWidget listing={listing} user={user} />
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-16 pt-10 mb-12">
          <h3 className="text-2xl font-bold mb-6 text-white">Leave a Review</h3>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-black/20 p-6 rounded-2xl border border-white/5">
              <StarRating rating={review.rating} setRating={(val) => setReview({...review, rating: val})} />
              <textarea
                value={review.comment}
                className="w-full bg-black/40 border border-white/10 p-4 rounded-xl text-white placeholder-gray-500 focus:border-rose-500 outline-none transition resize-none h-32"
                placeholder="Share your experience..."
                onChange={e => setReview({...review, comment: e.target.value})}
                required
              />
              <button className="mt-4 bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-gray-200 transition">
                Submit Review
              </button>
            </form>
          ) : <p className="text-gray-400 bg-black/20 p-4 rounded-xl inline-block border border-white/5">Please login to review.</p>}
        </div>

        <div className="border-t border-white/10 pt-10 mb-12">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <h3 className="text-2xl font-bold text-white">Guest Reviews</h3>
            {listing.reviews?.length > 0 && (
              <button
                onClick={handleSummarize}
                disabled={summarizing}
                className="bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl border border-white/10 backdrop-blur-sm transition disabled:opacity-50 flex items-center gap-2"
              >
                {summarizing ? "Summarizing..." : "✨ Summarize with AI"}
              </button>
            )}
          </div>

          {summary && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-gray-200 p-5 rounded-2xl mb-8 leading-relaxed">
              <p className="text-xs uppercase tracking-wider text-rose-400 font-bold mb-2">AI Summary</p>
              {summary}
            </div>
          )}

          {listing.reviews?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {listing.reviews.map(rev => (
                <div key={rev._id} className="bg-black/20 border border-white/5 p-6 rounded-2xl flex flex-col justify-between">
                  <div>
                    <p className="font-bold text-white mb-1">@{rev.author?.username}</p>
                    <StarRating rating={rev.rating} readOnly={true} />
                    <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-light mt-3">"{rev.comment}"</p>
                  </div>

                  {user && user._id === rev.author?._id && (
                    <div className="mt-6 flex justify-end">
                      <button onClick={() => handleDeleteReview(rev._id)} className="text-rose-400 hover:text-rose-300 text-sm font-medium transition">
                        Remove Review
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No reviews yet. Be the first to review!</p>
          )}
        </div>

        <h3 className="text-2xl font-bold mb-6 text-white">Where you'll be</h3>
        <div ref={mapContainer} className="h-[400px] w-full rounded-2xl border border-white/10 shadow-inner overflow-hidden mb-4" />
      </div>
    </div>
  );
};
export default ListingShow;
