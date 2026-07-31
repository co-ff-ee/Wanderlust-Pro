import React from 'react';
import { Link } from 'react-router-dom';

const MyListings = ({ allListings, user }) => {
  if (!user) {
    return <div className="p-20 text-center text-gray-500 font-medium text-lg">Please login to view your listings.</div>;
  }

  // Filter listings owned by the logged-in user
  const myListings = allListings.filter(listing => {
    const ownerId = listing.owner?._id || listing.owner;
    return ownerId === user._id;
  });

  return (
    <div className="relative min-h-screen w-full">
      
      {/* --- ADD THIS CSS FOR A PANNING ANIMATION --- */}
      <style>{`
        @keyframes pan {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        .animate-pan { animation: pan 40s infinite alternate ease-in-out; }
      `}</style>

      {/* --- FIXED FULL-SCREEN DYNAMIC BACKGROUND --- */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover animate-pan"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=2070&auto=format&fit=crop')", // Sleek luxury interior
          }}
        />
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      </div>

      {/* --- CONTENT LAYER --- */}
      <div className="relative z-10 max-w-6xl mx-auto pt-12 pb-20 p-6 font-sans">
        <h2 className="text-3xl font-bold text-white mb-8 drop-shadow-md">My Dashboard</h2>
        
        {myListings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/5 backdrop-blur-lg rounded-3xl border border-dashed border-white/30 shadow-2xl">
            <div className="bg-white/10 p-6 rounded-full shadow-sm mb-6 border border-white/20">
              <svg className="w-12 h-12 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-md">No villas yet</h2>
            <p className="text-gray-300 mb-6 max-w-sm text-center drop-shadow-md">It looks like you haven't published any villas. Start your hosting journey today!</p>
            <Link to="/new" className="px-8 py-3 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 transition shadow-lg hover:shadow-rose-500/30">
              Add Your First Villa
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {myListings.map(l => (
              <Link key={l._id} to={`/listings/${l._id}`} className="block group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 rounded-2xl border border-white/20 p-3 bg-white/10 backdrop-blur-md">
                <div className="overflow-hidden rounded-xl mb-4">
                  <img src={l.image?.url} className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-700" alt={l.title} />
                </div>
                <div className="px-2 pb-2">
                  <h3 className="font-bold text-xl text-white truncate drop-shadow-md">{l.title}</h3>
                  <p className="text-sm text-gray-300 mb-2 drop-shadow-md">{l.location}, {l.country}</p>
                  <p className="text-lg text-white font-medium drop-shadow-md">₹{l.price?.toLocaleString()} <span className="text-sm text-gray-300 font-light">/ night</span></p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;