import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const SocialMedia = () => {
  const [formData, setFormData] = useState({
    instagram: '',
    facebook: '',
    email: '',
    phoneNumber: '',
    tiktok: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSocialMedia();
  }, []);

  const fetchSocialMedia = async () => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      const response = await fetch(`${BASE_URL}/api/social-media`);
      if (response.ok) {
        const result = await response.json();
        if (result.data) {
          setFormData({
            instagram: result.data.instagram || '',
            facebook: result.data.facebook || '',
            email: result.data.email || '',
            phoneNumber: result.data.phoneNumber || '',
            tiktok: result.data.tiktok || ''
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch social media links', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/admin/social-media`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success('Footer information updated successfully!');
      } else {
        toast.error('Failed to update footer information.');
      }
    } catch (error) {
      toast.error('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 mt-10 bg-white rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Footer Information</h2>
      <p className="text-gray-500 mb-8">Update the contact info and social media links that appear dynamically in the website footer.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            <input 
              type="text" 
              name="phoneNumber" 
              value={formData.phoneNumber} 
              onChange={handleChange} 
              placeholder="+212 600-000000"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              placeholder="contact@bouzicars.com"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Instagram URL</label>
            <input 
              type="text" 
              name="instagram" 
              value={formData.instagram} 
              onChange={handleChange} 
              placeholder="https://instagram.com/bouzicars"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Facebook URL</label>
            <input 
              type="text" 
              name="facebook" 
              value={formData.facebook} 
              onChange={handleChange} 
              placeholder="https://facebook.com/bouzicars"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">TikTok URL</label>
            <input 
              type="text" 
              name="tiktok" 
              value={formData.tiktok} 
              onChange={handleChange} 
              placeholder="https://tiktok.com/@bouzicars"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none transition-colors"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="px-8 py-3 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SocialMedia;
