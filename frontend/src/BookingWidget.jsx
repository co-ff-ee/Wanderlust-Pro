import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { API_URL } from './config';

const BookingWidget = ({ listing, user }) => {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [booked, setBooked] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    axios.get(`${API_URL}/listings/${listing._id}/booked-dates`)
      .then(res => setBooked(res.data.data)).catch(() => {});
  }, [listing._id]);

  const nights = checkIn && checkOut ? Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000)) : 0;
  const total = nights * listing.price;
  const overlaps = () => checkIn && checkOut && booked.some(b => new Date(b.checkIn) < new Date(checkOut) && new Date(b.checkOut) > new Date(checkIn));

  const handleBook = async () => {
    if (!user) return toast.error("Please login to book.");
    if (!checkIn || !checkOut) return toast.error("Select both dates.");
    if (new Date(checkIn) >= new Date(checkOut)) return toast.error("Check-out must be after check-in.");
    if (overlaps()) return toast.error("Those dates overlap an existing booking. Please choose different dates!");

    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/listings/${listing._id}/bookings`, { checkIn, checkOut, guests }, { withCredentials: true });
      toast.success("Booking confirmed!");
      navigate('/my-trips');
    } catch (err) {
      toast.error(err.response?.data?.error || "Booking failed.");
      const res = await axios.get(`${API_URL}/listings/${listing._id}/booked-dates`);
      setBooked(res.data.data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-400 uppercase">Check-in</label>
          <input type="date" min={today} value={checkIn} onChange={e => setCheckIn(e.target.value)}
            className="w-full bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 mt-1 outline-none focus:border-rose-500" />
        </div>
        <div>
          <label className="text-xs text-gray-400 uppercase">Check-out</label>
          <input type="date" min={checkIn || today} value={checkOut} onChange={e => setCheckOut(e.target.value)}
            className="w-full bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 mt-1 outline-none focus:border-rose-500" />
        </div>
      </div>
      <div>
        <label className="text-xs text-gray-400 uppercase">Guests</label>
        <input type="number" min={1} max={listing.maxGuests || 1} value={guests} onChange={e => setGuests(e.target.value)}
          className="w-full bg-black/40 border border-white/10 text-white rounded-lg px-3 py-2 mt-1 outline-none focus:border-rose-500" />
      </div>
      {booked.length > 0 && (
        <div className="text-xs text-gray-400">
          Unavailable: {booked.map((b, i) => `${new Date(b.checkIn).toLocaleDateString()}–${new Date(b.checkOut).toLocaleDateString()}`).join(', ')}
        </div>
      )}
      {nights > 0 && (
        <div className="text-gray-300 text-sm border-t border-white/10 pt-3">
          ₹{listing.price?.toLocaleString()} × {nights} night{nights > 1 ? 's' : ''} = <span className="font-bold text-white">₹{total.toLocaleString()}</span>
        </div>
      )}
      <button onClick={handleBook} disabled={submitting}
        className="w-full bg-rose-500 text-white px-6 py-4 rounded-xl font-bold hover:bg-rose-600 transition shadow-[0_0_20px_rgba(244,63,94,0.4)] disabled:opacity-50">
        {submitting ? "Booking..." : "Reserve"}
      </button>
    </div>
  );
};
export default BookingWidget;
