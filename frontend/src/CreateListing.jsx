import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { API_URL } from './config';

const CreateListing = ({ onListingCreated }) => {
  const [formData, setFormData] = useState({ 
    title: '', description: '', price: '', location: '', country: '', 
    maxGuests: 1, category: 'Beachfront', amenities: [] 
  });
  const [file, setFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const availableAmenities = ["WiFi", "Pool", "Air Conditioning", "Kitchen", "Free Parking", "Hot Tub"];

  const handleAmenityChange = (amenity) => {
    setFormData(prev => {
      const newAmenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities: newAmenities };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const data = new FormData();
    
    // Append standard fields
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('location', formData.location);
    data.append('country', formData.country);
    data.append('maxGuests', formData.maxGuests);
    data.append('category', formData.category);
    
    // CRITICAL: Stringify the array so multer doesn't corrupt it
    data.append('amenities', JSON.stringify(formData.amenities));
    
    if (file) data.append('image', file);

    try {
      await axios.post(`${API_URL}/listings/create`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true 
      });

      toast.success("Villa published successfully!");
      if (onListingCreated) await onListingCreated(); 
      navigate('/');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error || "Error creating listing.";
      toast.error(msg);
      setErrorMsg(msg);
    }
  };

  return (
    <div className="min-h-screen relative font-sans flex items-center justify-center py-12">
      {/* Dynamic Background Image */}
      <div 
        className="fixed inset-0 bg-cover bg-center z-[-2]"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop')" }}
      />
      {/* Dark Overlay for readability */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[-1]" />

      <div className="w-full max-w-2xl mx-auto p-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-white mb-8">Host a new Villa</h2>
        
        {errorMsg && <div className="bg-rose-500/20 border border-rose-500/50 text-rose-200 p-4 rounded-xl mb-6 text-sm backdrop-blur-sm">{errorMsg}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <input type="text" placeholder="Villa Title" className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition" onChange={e => setFormData({...formData, title: e.target.value})} required />
          
          <textarea placeholder="Describe your sanctuary..." rows={3} className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition resize-none" onChange={e => setFormData({...formData, description: e.target.value})} required />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input type="number" min="1" placeholder="Price per night (₹)" className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition" onChange={e => setFormData({...formData, price: e.target.value})} required />
            <input type="number" min="1" placeholder="Max Guests" className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition" onChange={e => setFormData({...formData, maxGuests: e.target.value})} required />
            <input type="text" placeholder="Location (e.g., Pune)" className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition" onChange={e => setFormData({...formData, location: e.target.value})} required />
            <input type="text" placeholder="Country" className="w-full p-4 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition" onChange={e => setFormData({...formData, country: e.target.value})} required />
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

            <div className="border border-dashed border-white/20 rounded-xl p-3 bg-black/20 text-center hover:bg-black/40 transition">
              <input type="file" onChange={e => setFile(e.target.files[0])} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-rose-500 file:text-white hover:file:bg-rose-600 transition cursor-pointer" required />
            </div>
          </div>

          {/* Amenities Grid */}
          <div className="pt-2">
            <p className="text-gray-300 text-sm mb-3 font-medium">Amenities</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableAmenities.map(amenity => (
                <label key={amenity} className="flex items-center space-x-2 text-sm text-gray-300 cursor-pointer hover:text-white transition">
                  <input type="checkbox" className="rounded border-white/20 bg-black/30 text-rose-500 focus:ring-rose-500 focus:ring-offset-gray-900" 
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-rose-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-rose-600 shadow-[0_0_20px_rgba(244,63,94,0.4)] transition mt-6">
            Publish Property
          </button>
        </form>
      </div>
    </div>
  );
};
export default CreateListing;
