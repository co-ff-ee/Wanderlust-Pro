import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { API_URL } from './config';

const MyTrips = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings/my-trips`, { withCredentials: true });
      setBookings(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    try {
      await axios.patch(`${API_URL}/bookings/${id}/cancel`, {}, { withCredentials: true });
      toast.success("Booking cancelled.");
      fetchBookings();
    } catch (err) { toast.error("Failed to cancel."); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-black"><div className="text-rose-500 animate-pulse">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-black py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-10">My Trips</h1>
        {bookings.length === 0 ? (
          <p className="text-gray-400">No trips yet. <Link to="/" className="text-rose-400 underline">Find a villa</Link>.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => (
              <div key={b._id} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <img src={b.listing?.image?.url} className="w-24 h-24 object-cover rounded-xl" alt={b.listing?.title} />
                  <div>
                    <Link to={`/listings/${b.listing?._id}`} className="text-white font-bold text-lg hover:text-rose-400">{b.listing?.title}</Link>
                    <p className="text-gray-400 text-sm mt-1">{new Date(b.checkIn).toLocaleDateString()} – {new Date(b.checkOut).toLocaleDateString()} · {b.guests} guest{b.guests > 1 ? 's' : ''}</p>
                    <p className="text-gray-300 text-sm mt-1">₹{b.totalPrice?.toLocaleString()} total</p>
                    <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>{b.status}</span>
                  </div>
                </div>
                {b.status === 'confirmed' && <button onClick={() => handleCancel(b._id)} className="text-rose-400 hover:text-rose-300 text-sm font-medium">Cancel</button>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default MyTrips;
