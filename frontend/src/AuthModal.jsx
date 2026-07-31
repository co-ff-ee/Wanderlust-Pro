import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_URL } from './config';

const AuthModal = ({ isOpen, onClose, onAuthSuccess, type }) => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = type === 'signup' ? '/signup' : '/login';
      const res = await axios.post(`${API_URL}/user${endpoint}`, formData);
      if (res.data.success) {
        onAuthSuccess(res.data.user);
        onClose();
      }
      toast.success("Welcome To Wanderlust PRO!")
    } catch (err) {
      toast.error("Invalid credentials");
      console.log(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-2xl w-96 shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 capitalize">{type}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'signup' && (
            <input type="email" placeholder="Email" className="w-full p-3 border rounded-xl" onChange={e => setFormData({...formData, email: e.target.value})} />
          )}
          <input type="text" placeholder="Username" className="w-full p-3 border rounded-xl" onChange={e => setFormData({...formData, username: e.target.value})} />
          <input type="password" placeholder="Password" className="w-full p-3 border rounded-xl" onChange={e => setFormData({...formData, password: e.target.value})} />
          <button className="w-full bg-rose-500 text-white py-3 rounded-xl font-bold hover:bg-rose-600">
            {type === 'signup' ? 'Sign Up' : 'Login'}
          </button>
        </form>
        <button onClick={onClose} className="mt-4 text-gray-400 w-full text-sm">Cancel</button>
      </div>
    </div>
  );
};

export default AuthModal;
