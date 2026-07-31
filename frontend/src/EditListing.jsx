import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_URL } from './config';

const EditListing = ({ onListingUpdated }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  
  // State now includes the new schema fields with safe defaults
  const [formData, setFormData] = useState({
    title: '', description: '', price: '', location: '', country: '',
    maxGuests: 1, category: 'Beachfront', amenities: []
  });
  
  const [existingImage, setExistingImage] = useState("");
  const [newFile, setNewFile] = useState(null);

  const availableAmenities = ["WiFi", "Pool", "Air Conditioning", "Kitchen", "Free Parking", "Hot Tub"];

  const handleAmenityChange = (amenity) => {
    setFormData(prev => {
      const newAmenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities: newAmenities };
    });
  };

  // 1. Fetch and safely pre-fill the listing data
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await axios.get(`${API_URL}/listings/${id}`);
        const data = res.data.data;
        
        // Defensive coding: Fallbacks for legacy listings created before the schema update
        setFormData({
          title: data.title || '',
          description: data.description || '',
          price: data.price || '',
          location: data.location || '',
          country: data.country || '',
          maxGuests: data.maxGuests || 1,
          category: data.category || 'Beachfront',
          amenities: data.amenities || []
        });
        setExistingImage(data.image?.url);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setErrorMsg("Failed to load listing details.");
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  // 2. Handle the update submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('location', formData.location);
    data.append('country', formData.country);
    data.append('maxGuests', formData.maxGuests);
    data.append('category', formData.category);
    
    // CRITICAL: Stringify the array for the multipart/form-data transport layer
    data.append('amenities', JSON.stringify(formData.amenities));
    
    if (newFile) {
        data.append('image', newFile);
    }

    try {

      await axios.put(`${API_URL}/listings/${id}/edit`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true 
      });
      if (onListingUpdated) await onListingUpdated();
      toast.success("Villa details updated!");
      navigate(`/listings/${id}`);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error || "Error updating listing.";
      toast.error(msg);
      setErrorMsg(msg);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="text-rose-500 text-xl font-bold animate-pulse">Loading Editor...</div>
    </div>
  );

  return (
    <div className="min-h-screen relative font-sans flex items-center justify-center py-12">
      {/* Dynamic Background Image to match the Create UI */}
      <div 
        className="fixed inset-0 bg-cover bg-center z-[-2]"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop')" }}
      />
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[-1]" />

      <div className="w-full max-w-2xl mx-auto p-8 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 shadow-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-white mb-8">Edit Your Villa</h2>
        
        {errorMsg && <div className="bg-rose-500/20 border border-rose-500/50 text-rose-200 p-4 rounded-xl mb-6 text-sm backdrop-blur-sm">{errorMsg}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <input type="text" placeholder="Villa Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition" required />
          
          <textarea placeholder="Description" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition resize-none" required />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input type="number" min="1" placeholder="Price (₹)" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition" required />
            <input type="number" min="1" placeholder="Max Guests" value={formData.maxGuests} onChange={e => setFormData({...formData, maxGuests: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition" required />
            <input type="text" placeholder="Location" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition" required />
            <input type="text" placeholder="Country" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full p-4 bg-black/40 border border-white/10 rounded-xl text-white focus:border-rose-500 outline-none transition" required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Category Dropdown enforcing strict Enum */}
            <select 
              className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-gray-200 focus:border-rose-500 outline-none transition cursor-pointer"
              onChange={e => setFormData({...formData, category: e.target.value})}
              value={formData.category}
              required
            >
              <option value="" disabled className="bg-zinc-900 text-gray-200">Select a Category</option>
              <option value="Beachfront" className="bg-zinc-900 text-gray-200 p-2">Beachfront</option>
              <option value="Mountain" className="bg-zinc-900 text-gray-200 p-2">Mountain</option>
              <option value="City" className="bg-zinc-900 text-gray-200 p-2">City</option>
              <option value="Lakefront" className="bg-zinc-900 text-gray-200 p-2">Lakefront</option>
              <option value="Cabin" className="bg-zinc-900 text-gray-200 p-2">Cabin</option>
              <option value="Ski-in/out" className="bg-zinc-900 text-gray-200 p-2">Ski-in / Ski-out</option>
              <option value="Countryside" className="bg-zinc-900 text-gray-200 p-2">Countryside</option>
              <option value="Forest" className="bg-zinc-900 text-gray-200 p-2">Forest</option>
              <option value="Desert" className="bg-zinc-900 text-gray-200 p-2">Desert</option>
              <option value="Mansion" className="bg-zinc-900 text-gray-200 p-2">Mansion</option>
            </select>

            <div className="border border-dashed border-white/20 rounded-xl p-3 bg-black/30 text-center hover:bg-black/50 transition">
              <span className="block text-xs text-gray-400 mb-1">Upload New Image (Optional)</span>
              <input type="file" onChange={e => setNewFile(e.target.files[0])} className="w-full text-sm text-gray-400 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-gray-700 file:text-white hover:file:bg-gray-600 transition cursor-pointer" />
            </div>
          </div>

          {/* Current Image Preview */}
          {existingImage && (
            <div className="bg-black/30 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
              <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Current Image</label>
              <img src={existingImage} alt="Current Villa" className="w-full h-40 object-cover rounded-lg border border-white/20" />
            </div>
          )}

          {/* Amenities Grid */}
          <div className="pt-2">
            <p className="text-gray-300 text-sm mb-3 font-medium">Amenities</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableAmenities.map(amenity => (
                <label key={amenity} className="flex items-center space-x-2 text-sm text-gray-300 cursor-pointer hover:text-white transition">
                  <input type="checkbox" className="rounded border-white/20 bg-black/40 text-rose-500 focus:ring-rose-500 focus:ring-offset-gray-900" 
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-white text-black py-4 rounded-xl font-bold text-lg hover:bg-gray-200 shadow-[0_0_15px_rgba(255,255,255,0.3)] transition mt-6">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditListing;
