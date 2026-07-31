import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_URL } from './config';

const SearchInterface = ({ onSearchResults, initialQuery = "" }) => {
  const [prompt, setPrompt] = useState(initialQuery);
  const [loading, setLoading] = useState(false);

  const executeSearch = async (query) => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/listings/ai-search`, { prompt: query });
      const { data, aiParsed } = res.data;

      onSearchResults(data, aiParsed, query);

      if (data.length === 0) {
        toast("No villas found for that criteria. Try being less specific!", { icon: '🔍' });
      }
    } catch (err) {
      toast.error("AI is taking a nap. Try again!");
    } finally {
      setLoading(false);
    }
  };

  // Auto-run the search if we arrived with a query already in the URL
  // (back-navigation, refresh, or a shared search link)
  useEffect(() => {
    if (initialQuery) {
      executeSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    executeSearch(prompt);
  };

  return (
    <form onSubmit={handleSearch} className="w-full max-w-2xl mx-auto my-12 px-4">
      <div className="relative group">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'A quiet mansion with a pool for 6 people near the mountains'"
          className="w-full p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:border-rose-500 outline-none transition-all shadow-xl"
        />
        <button
          type="submit"
          disabled={loading}
          className="absolute right-3 top-3 bottom-3 px-6 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 transition disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Search"}
        </button>
      </div>
    </form>
  );
};
export default SearchInterface;
