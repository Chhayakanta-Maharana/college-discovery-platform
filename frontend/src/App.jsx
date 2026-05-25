import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, MapPin, Star, Globe, User, LogOut, 
  Bookmark, BookmarkCheck, ArrowLeftRight, X, 
  MessageSquare, BookOpen, Briefcase, Info, Eye,
  GraduationCap, Award, Building, Landmark, Sun, Moon, Filter, SlidersHorizontal
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getCollegeImage = (collegeId) => {
  const campusImages = [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1525920980462-9e013e7ff0f5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498243691219-0f41f5e7c716?auto=format&fit=crop&w=800&q=80',
  ];
  const idx = (collegeId || 0) % campusImages.length;
  return campusImages[idx];
};

function App() {
  // Navigation & Views
  const [activeTab, setActiveTab] = useState('discover'); // discover, compare, saved
  


  // Auth State
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // login or register
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Colleges & Filtering
  const [colleges, setColleges] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [minFees, setMinFees] = useState('');
  const [maxFees, setMaxFees] = useState('');
  const [minRating, setMinRating] = useState('');
  const [ownership, setOwnership] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const [statesList, setStatesList] = useState([]);
  const [stream, setStream] = useState('All'); 
  const [branch, setBranch] = useState(''); 
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  // Mobile Filters toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // College Detail Modal
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [newReview, setNewReview] = useState({ user_name: '', rating: '5', comment: '' });
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Comparison State
  const [compareList, setCompareList] = useState([]);
  const [compareData, setCompareData] = useState([]);
  const [compareLoading, setCompareLoading] = useState(false);

  // Saved Colleges List
  const [savedColleges, setSavedColleges] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);

  // Force Light Mode Always
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }, []);

  // Configure axios defaults when token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      fetchCurrentUser();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setUser(null);
    }
  }, [token]);

  // Fetch unique states list on mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await axios.get(`${API_URL}/colleges/states`);
        setStatesList(response.data);
      } catch (err) {
        console.error('Error fetching states:', err);
      }
    };
    fetchStates();
  }, []);

  // Fetch lists on tab/filter/sort change
  useEffect(() => {
    if (activeTab === 'discover') {
      fetchColleges();
    } else if (activeTab === 'saved') {
      fetchSavedColleges();
    }
  }, [activeTab, page, sort, ownership, selectedState, stream]);

  // Sync comparison data
  useEffect(() => {
    if (compareList.length > 0) {
      fetchCompareData();
    } else {
      setCompareData([]);
    }
  }, [compareList]);

  // Auth Functions
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/user`);
      setUser(response.data);
    } catch (error) {
      console.error('Invalid token or server down');
      setToken('');
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'login') {
        const response = await axios.post(`${API_URL}/auth/login`, {
          email: authForm.email,
          password: authForm.password
        });
        setToken(response.data.token);
        setUser(response.data.user);
        setShowAuthModal(false);
      } else {
        const response = await axios.post(`${API_URL}/auth/register`, authForm);
        setToken(response.data.token);
        setUser(response.data.user);
        setShowAuthModal(false);
      }
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.response?.data?.errors?.[0]?.msg || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setSavedColleges([]);
    if (activeTab === 'saved') {
      setActiveTab('discover');
    }
  };

  // College Data Fetching
  const fetchColleges = async (shouldResetPage = false) => {
    setLoading(true);
    try {
      const currentPage = shouldResetPage ? 1 : page;
      if (shouldResetPage) setPage(1);

      let queryParams = `page=${currentPage}&limit=6`;
      if (searchTerm) queryParams += `&search=${encodeURIComponent(searchTerm)}`;
      if (minFees) queryParams += `&minFees=${minFees}`;
      if (maxFees) queryParams += `&maxFees=${maxFees}`;
      if (minRating) queryParams += `&minRating=${minRating}`;
      if (ownership && ownership !== 'All') queryParams += `&ownership=${ownership}`;
      if (selectedState && selectedState !== 'All') queryParams += `&state=${encodeURIComponent(selectedState)}`;
      if (stream && stream !== 'All') queryParams += `&stream=${stream}`;
      if (branch) queryParams += `&branch=${encodeURIComponent(branch)}`;
      if (sort) queryParams += `&sort=${sort}`;

      const response = await axios.get(`${API_URL}/colleges?${queryParams}`);
      setColleges(response.data.colleges);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching colleges:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch single college detail
  const viewCollegeDetail = async (id) => {
    setDetailLoading(true);
    try {
      const response = await axios.get(`${API_URL}/colleges/${id}`);
      setSelectedCollege(response.data);
    } catch (error) {
      console.error('Error loading details:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  // Bookmark functions
  const toggleSaveCollege = async (collegeId, e) => {
    if (e) e.stopPropagation();
    if (!user) {
      setAuthMode('login');
      setShowAuthModal(true);
      return;
    }

    const isSaved = savedColleges.some(c => c.id === collegeId) || 
                    (selectedCollege?.id === collegeId && selectedCollege.isSaved);

    try {
      if (isSaved) {
        await axios.delete(`${API_URL}/colleges/${collegeId}/unsave`);
        setSavedColleges(prev => prev.filter(c => c.id !== collegeId));
        if (selectedCollege && selectedCollege.id === collegeId) {
          setSelectedCollege(prev => ({ ...prev, isSaved: false }));
        }
      } else {
        await axios.post(`${API_URL}/colleges/${collegeId}/save`);
        if (selectedCollege && selectedCollege.id === collegeId) {
          setSelectedCollege(prev => ({ ...prev, isSaved: true }));
        }
        fetchSavedColleges();
      }
      
      if (activeTab === 'saved') {
        fetchSavedColleges();
      }
    } catch (err) {
      console.error('Error toggling save:', err);
    }
  };

  const fetchSavedColleges = async () => {
    if (!token) return;
    setSavedLoading(true);
    try {
      const response = await axios.get(`${API_URL}/colleges/saved/all`);
      setSavedColleges(response.data);
    } catch (error) {
      console.error('Error fetching saved colleges:', error);
    } finally {
      setSavedLoading(false);
    }
  };

  // Comparison logic
  const toggleCompare = (college, e) => {
    if (e) e.stopPropagation();
    if (compareList.includes(college.id)) {
      setCompareList(prev => prev.filter(id => id !== college.id));
    } else {
      if (compareList.length >= 3) {
        alert('You can compare up to 3 colleges at once.');
        return;
      }
      setCompareList(prev => [...prev, college.id]);
    }
  };

  const fetchCompareData = async () => {
    setCompareLoading(true);
    try {
      const ids = compareList.join(',');
      const response = await axios.get(`${API_URL}/colleges/compare?ids=${ids}`);
      setCompareData(response.data);
    } catch (error) {
      console.error('Error loading comparison:', error);
    } finally {
      setCompareLoading(false);
    }
  };

  // Review submission
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSuccess('');
    try {
      const response = await axios.post(`${API_URL}/colleges/${selectedCollege.id}/review`, {
        user_name: newReview.user_name || user?.name || 'Anonymous',
        rating: newReview.rating,
        comment: newReview.comment
      });
      
      setSelectedCollege(prev => ({
        ...prev,
        rating: ((parseFloat(prev.rating) * prev.reviews.length + parseFloat(newReview.rating)) / (prev.reviews.length + 1)).toFixed(1),
        reviews: [response.data, ...prev.reviews]
      }));
      setNewReview({ user_name: '', rating: '5', comment: '' });
      setReviewSuccess('Review posted successfully!');
      fetchColleges(); // reload main lists
    } catch (err) {
      console.error('Error submitting review:', err);
    }
  };

  const handleStudyGoalClick = (selectedStream) => {
    setStream(selectedStream);
    setPage(1);
    setActiveTab('discover');
    // Scroll smoothly to results
    const resultsElement = document.getElementById('results-section');
    if (resultsElement) {
      resultsElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchColleges(true);
    const resultsElement = document.getElementById('results-section');
    if (resultsElement) {
      resultsElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatPrice = (price) => {
    // If it's a global college (fees > 15 lakhs) we format in LPA or standard Lakhs
    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} Lakh`;
    }
    return `₹${price.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans transition-colors duration-300 text-gray-800">
      
      {/* HEADER / NAVBAR */}
      <header className="bg-[#1E293B] text-white sticky top-0 z-30 shadow-md border-b transition-colors">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => {
            setStream('All');
            setSearchTerm('');
            setBranch('');
            setActiveTab('discover');
          }}>
            <div className="bg-[#F97316] text-white p-2 rounded-lg font-bold text-xl shadow-lg">
              cV
            </div>
            <div>
              <span className="font-extrabold text-2xl tracking-tight text-white">collegeView</span>
              <span className="text-[#F97316] font-bold text-[9px] block -mt-1 tracking-wider uppercase">Indian Directory</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => { setActiveTab('discover'); setStream('All'); }}
              className={`pb-1 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'discover' && stream === 'All'
                  ? 'border-[#F97316] text-[#F97316]'
                  : 'border-transparent text-gray-300 hover:text-white'
              }`}
            >
              All Courses
            </button>
            {['Engineering', 'Management', 'Commerce', 'Arts'].map((st) => (
              <button
                key={st}
                onClick={() => { setActiveTab('discover'); setStream(st); }}
                className={`pb-1 text-xs font-bold border-b-2 transition-all ${
                  activeTab === 'discover' && stream === st
                    ? 'border-[#F97316] text-[#F97316]'
                    : 'border-transparent text-gray-300 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
            <button
              onClick={() => setActiveTab('compare')}
              className={`pb-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1 ${
                activeTab === 'compare' 
                  ? 'border-[#F97316] text-[#F97316]' 
                  : 'border-transparent text-gray-300 hover:text-white'
              }`}
            >
              <ArrowLeftRight size={13} />
              Compare ({compareList.length})
            </button>
            {user && (
              <button
                onClick={() => setActiveTab('saved')}
                className={`pb-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1 ${
                  activeTab === 'saved' 
                    ? 'border-[#F97316] text-[#F97316]' 
                    : 'border-transparent text-gray-300 hover:text-white'
                }`}
              >
                <Bookmark size={13} />
                Shortlist ({savedColleges.length})
              </button>
            )}
          </nav>

          {/* Controls & Theme & Auth Info */}
          <div className="flex items-center gap-4">


            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 bg-[#334155] px-3.5 py-1.5 rounded-full border border-slate-700">
                  <div className="bg-[#F97316] text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-[10px]">
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className="text-[11px] font-semibold text-gray-200">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center border border-gray-650 hover:border-red-400 hover:text-red-400 p-2 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setShowAuthModal(true);
                }}
                className="bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs px-4 py-2 rounded-lg transition-all shadow-md flex items-center gap-1"
              >
                <User size={14} />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO BANNER SECTION */}
      {activeTab === 'discover' && (
        <section 
          className="relative h-[340px] bg-cover bg-center flex items-center justify-center text-center px-4 transition-all duration-300"
          style={{ 
            backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.9)), url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')` 
          }}
        >
          <div className="max-w-2xl w-full">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Discover verified data on <span className="text-[#F97316]">collegeView</span>
            </h1>
            <p className="text-gray-300 text-xs sm:text-sm mt-2 font-medium tracking-wide">
              Explore tuition pricing, branches, real photos, and ratings for 40,000+ Indian Colleges and Universities
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col sm:flex-row gap-2 bg-white/10 p-1.5 rounded-xl backdrop-blur-md">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by state, city, name, or courses (e.g. IIT Delhi)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg text-xs border-0 focus:outline-none text-gray-900 bg-white shadow-inner font-semibold"
                />
              </div>
              <button
                type="submit"
                className="bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-xs px-6 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-md"
              >
                Search
              </button>
            </form>
          </div>
        </section>
      )}

      {/* CORE MAIN CONTENT */}
      <main className="flex-1 container mx-auto px-4 py-6">
        
        {/* DISCOVER TAB */}
        {activeTab === 'discover' && (
          <div className="space-y-8">

            {/* STUDY GOALS */}
            <div>
              <h2 className="text-lg font-black mb-3 tracking-tight flex items-center gap-2">
                <GraduationCap className="text-[#F97316]" size={20} />
                Select Your Study Goal
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Engineering', count: '6,383 Colleges', icon: <Building className="text-blue-500" /> },
                  { name: 'Management', count: '8,085 Colleges', icon: <Award className="text-emerald-500" /> },
                  { name: 'Commerce', count: '5,111 Colleges', icon: <Landmark className="text-amber-500" /> },
                  { name: 'Arts', count: '5,741 Colleges', icon: <GraduationCap className="text-indigo-500" /> }
                ].map((goal) => (
                  <div
                    key={goal.name}
                    onClick={() => handleStudyGoalClick(goal.name)}
                    className={`bg-white rounded-xl border border-gray-200 p-4 cursor-pointer shadow-xs transition-all flex flex-col justify-between hover:shadow-md hover:border-[#F97316]/50 group ${
                      stream === goal.name ? 'border-[#F97316] ring-2 ring-[#F97316]/20' : ''
                    }`}
                  >
                    <div className="bg-gray-50 rounded-lg p-2.5 w-fit group-hover:scale-105 transition-transform">
                      {goal.icon}
                    </div>
                    <div className="mt-3">
                      <h4 className="font-extrabold text-gray-800 text-sm">{goal.name}</h4>
                      <span className="text-[10px] text-gray-400 font-semibold mt-0.5 block">{goal.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MOBILE FLOATING FILTER TOGGLE */}
            <div className="lg:hidden flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <span className="text-xs font-bold text-gray-500">Configure parameters</span>
              <button
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="bg-[#F97316] text-white text-xs font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm"
              >
                <SlidersHorizontal size={13} />
                {showMobileFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            {/* LISTINGS & FILTERS */}
            <div id="results-section" className="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-2">
              
              {/* Filter Sidebar (Responsive collapse) */}
              <aside className={`${
                showMobileFilters ? 'block' : 'hidden lg:block'
              } bg-white rounded-xl border border-gray-200 p-5 shadow-xs h-fit sticky top-20 transition-all duration-300`}>
                <div className="flex justify-between items-center mb-4 pb-2.5 border-b border-gray-100">
                  <h3 className="font-black text-gray-900 text-base">Filter Panel</h3>
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setMinFees('');
                      setMaxFees('');
                      setMinRating('');
                      setOwnership('All');
                      setSelectedState('All');
                      setStream('All');
                      setBranch('');
                      setSort('');
                      setTimeout(() => fetchColleges(true), 50);
                    }}
                    className="text-xs text-[#F97316] hover:underline font-bold"
                  >
                    Clear All
                  </button>
                </div>

                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Select State</label>
                  <select
                    value={selectedState}
                    onChange={(e) => { setSelectedState(e.target.value); setPage(1); }}
                    className="w-full border border-gray-300 rounded-lg p-2 text-xs font-semibold focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-700 focus:outline-none"
                  >
                    <option value="All">All Indian States</option>
                    {statesList.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Branch / Course filter */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Branch / Major</label>
                  <select
                    value={branch}
                    onChange={(e) => { setBranch(e.target.value); setPage(1); }}
                    className="w-full border border-gray-300 rounded-lg p-2 text-xs font-semibold focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-700 focus:outline-none"
                  >
                    <option value="">All Branches</option>
                    <option value="Computer Science">Computer Science & Engineering</option>
                    <option value="Electrical">Electrical / Electronics</option>
                    <option value="General Management">Management / General MBA</option>
                    <option value="Economics">Economics</option>
                    <option value="B.Com">B.Com Honours</option>
                  </select>
                </div>

                {/* Fees filter */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Max Annual Fees</label>
                  <select
                    value={maxFees}
                    onChange={(e) => { setMaxFees(e.target.value); setPage(1); }}
                    className="w-full border border-gray-300 rounded-lg p-2 text-xs font-semibold focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-700 focus:outline-none"
                  >
                    <option value="">Any Fees</option>
                    <option value="50000">Under ₹50,000</option>
                    <option value="250000">Under ₹2.5 Lakhs</option>
                    <option value="600000">Under ₹6 Lakhs</option>
                    <option value="1500000">Under ₹15 Lakhs</option>
                    <option value="5000000">Global (Under ₹50 Lakhs)</option>
                  </select>
                </div>

                {/* Ratings filter */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Min Rating</label>
                  <select
                    value={minRating}
                    onChange={(e) => { setMinRating(e.target.value); setPage(1); }}
                    className="w-full border border-gray-300 rounded-lg p-2 text-xs font-semibold focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-700 focus:outline-none"
                  >
                    <option value="">Any Rating</option>
                    <option value="4.2">4.2+ Stars</option>
                    <option value="4.5">4.5+ Stars</option>
                    <option value="4.7">4.7+ Stars</option>
                  </select>
                </div>

                {/* Ownership Type */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Ownership Type</label>
                  <div className="flex gap-2">
                    {['All', 'Public', 'Private'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => { setOwnership(type); setPage(1); }}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                          ownership === type
                            ? 'bg-[#F97316] text-white border-[#F97316]'
                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sorting */}
                <div className="mb-5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Sort Results</label>
                  <select
                    value={sort}
                    onChange={(e) => { setSort(e.target.value); setPage(1); }}
                    className="w-full border border-gray-300 rounded-lg p-2 text-xs font-semibold focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-700 focus:outline-none"
                  >
                    <option value="">Default Ranking</option>
                    <option value="rating_desc">Highest Rated First</option>
                    <option value="fees_asc">Lowest Fees First</option>
                    <option value="fees_desc">Highest Fees First</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    fetchColleges(true);
                    setShowMobileFilters(false);
                  }}
                  className="w-full bg-[#1E293B] hover:bg-[#0F172A] text-white text-xs font-extrabold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-sm"
                >
                  Apply Filters
                </button>
              </aside>

              {/* Listings Results */}
              <section className="lg:col-span-3 flex flex-col justify-between min-h-[500px]">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-extrabold text-gray-900 text-base">
                      Showing {pagination.totalItems} {pagination.totalItems === 1 ? 'College' : 'Colleges'}
                      {stream !== 'All' ? ` for ${stream}` : ''}
                    </h3>
                  </div>

                  {loading ? (
                    <div className="grid grid-cols-1 gap-5">
                      {[1, 2, 3].map(n => (
                        <div key={n} className="bg-white rounded-xl border border-gray-200 h-64 animate-pulse"></div>
                      ))}
                    </div>
                  ) : colleges.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-gray-200 shadow-xs">
                      <p className="text-gray-550 text-base font-semibold">No colleges match your filter configurations.</p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setMinFees('');
                          setMaxFees('');
                          setMinRating('');
                          setOwnership('All');
                          setStream('All');
                          setBranch('');
                          setSort('');
                          setTimeout(() => fetchColleges(true), 50);
                        }}
                        className="mt-4 text-[#F97316] hover:underline font-bold text-xs"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5">
                      {colleges.map((college) => {
                        const isSaved = user && savedColleges.some(sc => sc.id === college.id);
                        const isCompareSelected = compareList.includes(college.id);
                        return (
                          <div 
                            key={college.id} 
                            className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row group"
                          >
                            {/* College Image Banner */}
                            <div className="sm:w-56 h-40 sm:h-auto bg-gray-150 relative flex-shrink-0">
                              <img
                                src={getCollegeImage(college.id)}
                                alt={college.name}
                                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                              />
                              <span className="absolute top-2 left-2 text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm text-white bg-[#1E293B]">
                                {college.ownership}
                              </span>
                            </div>

                            {/* College Info Details */}
                            <div className="p-5 flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-4">
                                  <h3 
                                    onClick={() => viewCollegeDetail(college.id)}
                                    className="font-extrabold text-gray-900 text-base sm:text-lg group-hover:text-[#F97316] transition-colors cursor-pointer leading-tight"
                                  >
                                    {college.name}
                                  </h3>
                                  <div className="flex items-center bg-[#FEF3C7] text-[#D97706] px-2 py-0.5 rounded-lg text-xs font-black border border-[#FDE68A] flex-shrink-0">
                                    <Star className="w-3.5 h-3.5 mr-0.5 fill-current" />
                                    {parseFloat(college.rating).toFixed(1)}
                                  </div>
                                </div>
                                
                                <div className="flex items-center text-gray-400 text-[10px] font-bold mt-1 gap-1">
                                  <MapPin size={11} className="flex-shrink-0" />
                                  <span>{college.location}</span>
                                  <span className="text-gray-300">|</span>
                                  <span className="text-indigo-650">{college.stream} Goal</span>
                                </div>

                                <p className="text-gray-500 text-xs mt-2.5 line-clamp-2 leading-relaxed">
                                  {college.description}
                                </p>

                                {/* Placement & Fees Quick metrics */}
                                <div className="grid grid-cols-3 gap-3 mt-3.5 bg-[#F8FAFC] border border-gray-100 p-2.5 rounded-lg">
                                  <div>
                                    <span className="text-[8px] uppercase font-bold text-gray-400 block tracking-wider">Avg Fees</span>
                                    <span className="text-xs font-black text-gray-700">{formatPrice(college.fees)}</span>
                                  </div>
                                  <div>
                                    <span className="text-[8px] uppercase font-bold text-gray-400 block tracking-wider">Avg Salary</span>
                                    <span className="text-xs font-black text-gray-700">₹{college.avg_package} LPA</span>
                                  </div>
                                  <div>
                                    <span className="text-[8px] uppercase font-bold text-gray-400 block tracking-wider">Highest Package</span>
                                    <span className="text-xs font-black text-emerald-600">₹{college.highest_package} LPA</span>
                                  </div>
                                </div>
                              </div>

                              {/* Card Actions */}
                              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 gap-2">
                                <button
                                  onClick={() => toggleCompare(college)}
                                  className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border flex items-center gap-1 transition-colors ${
                                    isCompareSelected
                                      ? 'bg-orange-50 text-[#F97316] border-[#FDE68A]'
                                      : 'bg-white text-gray-605 border-gray-300 hover:bg-gray-50'
                                  }`}
                                >
                                  <ArrowLeftRight size={11} />
                                  {isCompareSelected ? 'Selected' : 'Compare'}
                                </button>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => toggleSaveCollege(college.id, e)}
                                    className={`p-1.5 rounded-lg border transition-colors ${
                                      isSaved
                                        ? 'bg-red-50 text-red-600 border-red-200'
                                        : 'bg-white text-gray-400 border-gray-300 hover:bg-gray-50'
                                    }`}
                                    title={isSaved ? 'Remove from Shortlist' : 'Add to Shortlist'}
                                  >
                                    {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                                  </button>
                                  <button
                                    onClick={() => viewCollegeDetail(college.id)}
                                    className="bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1"
                                  >
                                    <Eye size={12} />
                                    Explore
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center items-center gap-3 mt-8">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                      className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-bold text-gray-500">
                      Page {page} of {pagination.totalPages}
                    </span>
                    <button
                      disabled={page === pagination.totalPages}
                      onClick={() => setPage(page + 1)}
                      className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      Next
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* COMPARE TAB */}
        {activeTab === 'compare' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight animate-fade-in">Compare Colleges</h2>
                <p className="text-gray-550 text-xs mt-0.5">Evaluate Indian programs side-by-side.</p>
              </div>
              {compareList.length > 0 && (
                <button
                  onClick={() => setCompareList([])}
                  className="text-xs text-red-600 hover:underline font-bold"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {compareList.length === 0 ? (
              <div className="text-center py-16">
                <ArrowLeftRight className="mx-auto text-gray-300 mb-4 animate-bounce" size={40} />
                <p className="text-gray-550 font-bold text-base">No colleges selected.</p>
                <p className="text-gray-400 text-xs mt-0.5">Find universities in the catalog and click Compare.</p>
                <button
                  onClick={() => setActiveTab('discover')}
                  className="mt-4 bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-xs px-5 py-2.5 rounded-lg shadow-md transition-all"
                >
                  Go back
                </button>
              </div>
            ) : compareLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316] mx-auto"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="p-3 border-b border-gray-200 text-left text-[10px] font-black uppercase tracking-wider text-gray-400 w-1/4">Metric</th>
                      {compareData.map((college) => (
                        <th key={college.id} className="p-3 border-b border-gray-200 text-left w-1/4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-extrabold text-gray-900 text-sm leading-tight">{college.name}</h4>
                              <span className="inline-block mt-1 text-[8px] font-black px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border">
                                {college.ownership}
                              </span>
                            </div>
                            <button
                              onClick={() => setCompareList(prev => prev.filter(id => id !== college.id))}
                              className="text-gray-400 hover:text-red-500 p-0.5"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </th>
                      ))}
                      {Array.from({ length: Math.max(0, 3 - compareData.length) }).map((_, i) => (
                        <th key={`empty-${i}`} className="p-3 border-b border-gray-200 text-left w-1/4 text-gray-300 font-normal italic text-xs">
                          Add a college
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'Stream Goal', key: 'stream' },
                      { label: 'Location & Country', key: 'location' },
                      { label: 'Estd. Year', key: 'established' },
                      { label: 'Rating Stars', key: 'rating', format: (val) => `${parseFloat(val).toFixed(1)} / 5.0` },
                      { label: 'Avg Tuition Fees', key: 'fees', format: (val) => `${formatPrice(val)}/yr` },
                      { label: 'Average Package', key: 'avg_package', format: (val) => `₹${val} LPA` },
                      { label: 'Highest Package', key: 'highest_package', format: (val) => `₹${val} LPA` }
                    ].map((row) => (
                      <tr key={row.label}>
                        <td className="p-3 border-b border-gray-100 font-bold text-xs text-gray-500">{row.label}</td>
                        {compareData.map((col) => (
                          <td key={col.id} className="p-3 border-b border-gray-100 text-xs font-semibold text-gray-800">
                            {row.format ? row.format(col[row.key]) : col[row.key]}
                          </td>
                        ))}
                        {Array.from({ length: Math.max(0, 3 - compareData.length) }).map((_, i) => (
                          <td key={`empty-td-${i}`} className="p-3 border-b border-gray-100 text-gray-300">-</td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td className="p-3"></td>
                      {compareData.map((college) => (
                        <td key={college.id} className="p-3">
                          <button
                            onClick={() => viewCollegeDetail(college.id)}
                            className="bg-[#1E293B] hover:bg-[#0F172A] text-white font-bold text-[10px] py-1.5 rounded-lg w-full text-center shadow-xs"
                          >
                            View Profile
                          </button>
                        </td>
                      ))}
                      {Array.from({ length: Math.max(0, 3 - compareData.length) }).map((_, i) => (
                        <td key={`empty-btn-${i}`} className="p-3"></td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SHORTLIST TAB */}
        {activeTab === 'saved' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
            <div>
              <h2 className="text-xl font-black text-gray-900 tracking-tight">Your Shortlisted Colleges</h2>
              <p className="text-gray-550 text-xs mt-0.5">Quickly track details for saved universities.</p>
            </div>

            {savedLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316] mx-auto"></div>
              </div>
            ) : savedColleges.length === 0 ? (
              <div className="text-center py-16">
                <Bookmark className="mx-auto text-gray-300 mb-4" size={40} />
                <p className="text-gray-550 font-bold text-sm">No bookmarks saved.</p>
                <p className="text-gray-400 text-xs mt-0.5">Go discover and click bookmark to short-list institutions.</p>
                <button
                  onClick={() => setActiveTab('discover')}
                  className="mt-4 bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-xs px-5 py-2.5 rounded-lg shadow-md"
                >
                  Search list
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
                {savedColleges.map((college) => (
                  <div key={college.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs flex flex-col justify-between group">
                    <div className="h-32 bg-gray-100 relative">
                      <img
                        src={getCollegeImage(college.id)}
                        alt={college.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-white/90 px-1.5 py-0.5 rounded-md text-[10px] font-black flex items-center shadow-xs">
                        <Star className="text-yellow-500 w-3 h-3 mr-0.5 fill-current" />
                        {parseFloat(college.rating).toFixed(1)}
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-extrabold text-gray-900 text-sm line-clamp-1 leading-tight">{college.name}</h3>
                        <p className="text-gray-400 text-[10px] font-bold mt-1 flex items-center gap-0.5">
                          <MapPin size={11} />
                          {college.location}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-2.5 border-t border-gray-100">
                        <button
                          onClick={(e) => toggleSaveCollege(college.id, e)}
                          className="text-[10px] text-red-500 hover:underline font-bold"
                        >
                          Remove
                        </button>
                        <button
                          onClick={() => viewCollegeDetail(college.id)}
                          className="bg-orange-55 text-[#F97316] hover:bg-orange-100 font-bold text-[10px] px-3 py-1.5 rounded-md transition-colors"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#1E293B] text-gray-400 py-6 border-t border-slate-800 mt-12 transition-colors">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs font-bold">
            © {new Date().getFullYear()} collegeView. Verified Indian College Discovery Hub.
          </p>
        </div>
      </footer>

      {/* AUTHENTICATION MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-gray-100 relative animate-in fade-in zoom-in duration-205 text-gray-800">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
            <h2 className="text-xl font-black text-gray-900 mb-1">
              {authMode === 'login' ? 'Sign In Account' : 'Register Profile'}
            </h2>
            <p className="text-gray-450 text-xs mb-5">
              Access shortlisted universities and publish official reviews.
            </p>

            {authError && (
              <div className="bg-red-50 text-red-650 text-xs p-2.5 rounded-lg border border-red-200 mb-3.5 font-bold">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-[9px] font-bold text-gray-450 uppercase mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none text-xs font-semibold text-gray-800"
                    placeholder="Rahul Roy"
                  />
                </div>
              )}
              <div>
                <label className="block text-[9px] font-bold text-gray-450 uppercase mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none text-xs font-semibold text-gray-800"
                  placeholder="name@email.com"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-gray-455 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none text-xs font-semibold text-gray-800"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-bold py-2.5 rounded-lg shadow-md transition-colors mt-5 text-xs"
              >
                {authMode === 'login' ? 'Sign In' : 'Register Account'}
              </button>
            </form>

            <div className="mt-4 text-center text-xs font-semibold text-gray-500">
              {authMode === 'login' ? (
                <>
                  New to platform?{' '}
                  <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className="text-[#F97316] font-bold hover:underline">
                    Register here
                  </button>
                </>
              ) : (
                <>
                  Already registered?{' '}
                  <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className="text-[#F97316] font-bold hover:underline">
                    Sign In
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COLLEGE DETAIL MODAL */}
      {selectedCollege && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-100 relative animate-in fade-in slide-in-from-bottom-4 duration-200">
            
            {/* Header banner */}
            <div className="h-56 bg-gray-100 relative">
              <img
                src={getCollegeImage(selectedCollege.id)}
                alt={selectedCollege.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"></div>
              
              <button
                onClick={() => { setSelectedCollege(null); setReviewSuccess(''); }}
                className="absolute top-3 right-3 bg-black/30 hover:bg-black/50 text-white rounded-full p-1.5 backdrop-blur-md border border-white/10 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-[10px] font-black bg-[#F97316] text-white px-2.5 py-0.5 rounded-full shadow-sm">
                  {selectedCollege.ownership} Institution
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-2 tracking-tight leading-snug">{selectedCollege.name}</h2>
                <p className="text-white/80 text-xs mt-1 flex items-center gap-1 font-semibold">
                  <MapPin size={12} className="text-gray-300" />
                  {selectedCollege.location}
                  <span className="mx-1">•</span>
                  <span>Estd. {selectedCollege.established}</span>
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column (Main Info) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Description */}
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 pb-2 border-b border-gray-100">
                    <Info className="text-[#F97316]" size={16} />
                    About Institution
                  </h3>
                  <p className="text-gray-500 text-xs mt-2.5 leading-relaxed">
                    {selectedCollege.description}
                  </p>
                </div>

                {/* Branch placements and Pricing */}
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 pb-2 border-b border-gray-100">
                    <BookOpen className="text-[#F97316]" size={16} />
                    Branch Wise Fees & Placement Statistics
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1 font-semibold">Accurate branch level fees structure and salary package averages.</p>
                  
                  <div className="border border-gray-200 rounded-xl overflow-hidden mt-3 shadow-xs divide-y divide-gray-150">
                    {selectedCollege.courses?.map((course) => (
                      <div key={course.id} className="p-3.5 bg-white hover:bg-gray-50/50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-gray-800 text-xs sm:text-sm">{course.name} ({course.branch})</h4>
                            <span className="text-[10px] font-semibold text-gray-405 block mt-0.5">Duration: {course.duration}</span>
                          </div>
                          <span className="font-black text-[#F97316] text-xs sm:text-sm">{formatPrice(course.fees)}/yr</span>
                        </div>

                        {course.avg_package && (
                          <div className="flex gap-4 mt-2.5 bg-[#F8FAFC] border border-gray-100 px-3 py-1.5 rounded-lg text-[10px]">
                            <div>
                              <span className="text-[8px] uppercase font-bold text-gray-400 block">Avg Salary</span>
                              <span className="font-bold text-gray-600">₹{course.avg_package} LPA</span>
                            </div>
                            <div>
                              <span className="text-[8px] uppercase font-bold text-gray-400 block">Highest Package</span>
                              <span className="font-bold text-emerald-600">₹{course.highest_package} LPA</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Overall Placements */}
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 pb-2 border-b border-gray-100">
                    <Briefcase className="text-[#F97316]" size={16} />
                    Overall Placement Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div className="bg-orange-50/30 border border-orange-100/50 p-3.5 rounded-xl">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Average CTC (Overall)</span>
                      <span className="text-xl font-black text-[#EA580C] mt-0.5 block">₹{selectedCollege.avg_package} LPA</span>
                    </div>
                    <div className="bg-emerald-50/30 border border-emerald-100/50 p-3.5 rounded-xl">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Highest CTC (Overall)</span>
                      <span className="text-xl font-black text-emerald-600 mt-0.5 block">₹{selectedCollege.highest_package} LPA</span>
                    </div>
                  </div>
                </div>

                {/* Reviews */}
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 pb-2 border-b border-gray-100">
                    <MessageSquare className="text-[#F97316]" size={16} />
                    Verified Reviews ({selectedCollege.reviews?.length || 0})
                  </h3>
                  <div className="space-y-3 mt-3">
                    {selectedCollege.reviews?.length === 0 ? (
                      <p className="text-gray-400 text-xs italic font-medium">No candidate reviews available.</p>
                    ) : (
                      selectedCollege.reviews?.map((review) => (
                        <div key={review.id} className="bg-gray-50 border border-gray-100 p-3.5 rounded-xl">
                          <div className="flex justify-between items-center">
                            <h4 className="font-extrabold text-gray-800 text-xs">{review.user_name}</h4>
                            <div className="flex items-center bg-white px-1.5 py-0.5 border border-gray-200 rounded-md text-[10px] font-black text-[#D97706]">
                              <Star className="w-3 h-3 mr-0.5 fill-current" />
                              {parseFloat(review.rating).toFixed(1)}
                            </div>
                          </div>
                          <p className="text-gray-650 text-xs mt-1.5 leading-relaxed">{review.comment}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column (Sidebars & Submit Review) */}
              <div className="space-y-5">
                
                {/* Stats Summary Card */}
                <div className="bg-gray-50 border border-gray-100 p-4.5 rounded-xl shadow-xs">
                  <h4 className="font-extrabold text-gray-900 mb-2.5 text-xs tracking-tight border-b border-gray-200/50 pb-1.5">Institutional Summary</h4>
                  <div className="space-y-2.5 text-xs font-semibold text-gray-650">
                    <div className="flex justify-between">
                      <span className="text-gray-450">Stream Category</span>
                      <span>{selectedCollege.stream}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-450">Estd. Year</span>
                      <span>{selectedCollege.established}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-455">Institute Rating</span>
                      <span className="flex items-center text-amber-600 font-extrabold">
                        <Star className="text-yellow-400 w-3.5 h-3.5 mr-0.5 fill-current" />
                        {parseFloat(selectedCollege.rating).toFixed(1)} / 5.0
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-455">Ownership</span>
                      <span>{selectedCollege.ownership}</span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <a
                      href={selectedCollege.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm text-xs"
                    >
                      <Globe size={14} />
                      Go To College Site
                    </a>

                    <button
                      onClick={() => toggleSaveCollege(selectedCollege.id)}
                      className={`w-full font-bold py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm text-xs border ${
                        selectedCollege.isSaved
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-[#F97316] hover:bg-[#EA580C] text-white border-[#F97316]'
                      }`}
                    >
                      {selectedCollege.isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      {selectedCollege.isSaved ? 'In Shortlist' : 'Add to Shortlist'}
                    </button>
                  </div>
                </div>

                {/* Submit Review Card */}
                <div className="bg-white border border-gray-205 p-4.5 rounded-xl shadow-xs">
                  <h4 className="font-extrabold text-gray-900 mb-2.5 text-xs tracking-tight border-b border-gray-200/50 pb-1.5 font-black">Submit Verified Review</h4>
                  {reviewSuccess && (
                    <div className="bg-emerald-50 text-emerald-600 text-[10px] p-2.5 rounded-lg border border-emerald-100 mb-2.5 font-bold">
                      {reviewSuccess}
                    </div>
                  )}
                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    {!user && (
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Your Full Name</label>
                        <input
                          type="text"
                          required
                          value={newReview.user_name}
                          onChange={(e) => setNewReview(prev => ({ ...prev, user_name: e.target.value }))}
                          placeholder="Sumit Roy"
                          className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-800"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Rating</label>
                      <select
                        value={newReview.rating}
                        onChange={(e) => setNewReview(prev => ({ ...prev, rating: e.target.value }))}
                        className="w-full border border-gray-300 rounded-lg p-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-800 font-semibold"
                      >
                        <option value="5">5 Stars (Excellent)</option>
                        <option value="4">4 Stars (Very Good)</option>
                        <option value="3">3 Stars (Average)</option>
                        <option value="2">2 Stars (Poor)</option>
                        <option value="1">1 Star (Very Bad)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Review Description</label>
                      <textarea
                        required
                        rows="2.5"
                        value={newReview.comment}
                        onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                        placeholder="Write candidate review details..."
                        className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F97316] bg-gray-50 text-gray-850 font-medium"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#1E293B] hover:bg-[#0F172A] text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-sm"
                    >
                      Post Review
                    </button>
                  </form>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;

