import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast'; // 1. Import Toaster

// --- CLEAN ARCHITECTURE: Importing your separate components ---
import AuthModal from './AuthModal';
import CreateListing from './CreateListing';
import ListingShow from './ListingShow';
import EditListing from './EditListing'; 
import MyListings from './MyListings'; // <-- ADDED THIS IMPORT
import Home from './Home';
import MyTrips from './MyTrips';


import { API_URL } from './config';
axios.defaults.withCredentials = true;

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("Route crashed:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-20 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Something went wrong loading this page.</h2>
          <button onClick={() => this.setState({ hasError: false })} className="text-rose-400 underline">
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [listings, setListings] = useState([]);
  const [user, setUser] = useState(null);
  const [authModal, setAuthModal] = useState({ isOpen: false, type: 'login' });
  const [loading, setLoading] = useState(true);
 

  const fetchAllListings = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/listings`);
      if (res.data.success) setListings(res.data.data);
    } catch (err) { 
      console.error("Error fetching listings:", err); 
    }
  }, []);

  useEffect(() => {
    axios.get(`${API_URL}/user/me`)
      .then(res => {
        if (res.data.success) setUser(res.data.user);
        setLoading(false);
        fetchAllListings();
      })
      .catch(() => { 
        setLoading(false); 
        fetchAllListings(); 
      });
  }, [fetchAllListings]);

  const handleLogout = async () => {
    try {
      await axios.get(`${API_URL}/user/logout`);
      setUser(null); 
      toast.success("You have been successfully logged out")
      window.location.href = '/'; 
    } catch (err) { 
      console.error("Logout failed", err); 
    }
  };

  if (loading) return <div className="p-20 text-center text-xl font-semibold">Loading Wanderlust...</div>;

  return (
    <Router>
      <Toaster position="top-center" />
      {/* 1. UPDATED NAVBAR: Sticky, z-index 50, and Dark Glassmorphism */}
      <nav className="sticky top-0 z-50 w-full border-b border-white/10 p-4 flex justify-between items-center bg-black/40 backdrop-blur-lg shadow-sm">
        <Link to="/" className="text-2xl font-extrabold text-rose-500 tracking-wide drop-shadow-md">
          Wanderlust Pro
        </Link>
        
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Link to="/my-listings" className="text-gray-200 font-semibold hover:text-rose-400 transition drop-shadow-md">
                My Dashboard
              </Link>
              <Link to="/my-trips" className="text-gray-200 font-semibold hover:text-rose-400 transition drop-shadow-md">My Trips</Link>
              <Link to="/new" className="text-rose-400 font-semibold hover:text-rose-300 transition drop-shadow-md">
                Create Villa
              </Link>
              <span className="text-gray-200 border-l border-white/20 pl-4 drop-shadow-md">
                Hi, {user?.username}
              </span>
              <button 
                className="bg-white/10 text-white border border-white/10 px-4 py-2 rounded-lg hover:bg-white/20 transition backdrop-blur-sm" 
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                className="font-semibold text-gray-200 hover:text-white transition drop-shadow-md" 
                onClick={() => setAuthModal({isOpen: true, type: 'login'})}
              >
                Login
              </button>
              <button 
                className="bg-rose-500 text-white px-5 py-2 rounded-lg font-bold hover:bg-rose-600 transition shadow-lg hover:shadow-rose-500/30" 
                onClick={() => setAuthModal({isOpen: true, type: 'signup'})}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listings/:id" element={<ListingShow user={user} onListingDeleted={fetchAllListings}/>} />
          <Route path="/listings/:id/edit" element={<EditListing onListingUpdated={fetchAllListings} />} />
          <Route path="/new" element={<CreateListing onListingCreated={fetchAllListings} />} />
          <Route path="/my-listings" element={<MyListings allListings={listings} user={user} />} />
          <Route path="/my-trips" element={<MyTrips />} />
        </Routes>
      </ErrorBoundary>

      <AuthModal 
        isOpen={authModal.isOpen} 
        type={authModal.type} 
        onClose={() => setAuthModal({...authModal, isOpen: false})} 
        onAuthSuccess={(u) => { setUser(u); setAuthModal({isOpen: false}); }} 
      />
    </Router>
  );
}