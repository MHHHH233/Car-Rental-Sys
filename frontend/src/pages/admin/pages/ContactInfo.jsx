import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { FiTrash2 } from 'react-icons/fi';

const ContactInfo = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/admin/contacts`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const result = await response.json();
        setContacts(result.data || []);
      }
    } catch (error) {
      toast.error('Failed to fetch contact submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    
    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
      const response = await fetch(`${BASE_URL}/api/admin/contacts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('Message deleted successfully');
        setContacts(contacts.filter(c => c.id !== id));
      } else {
        toast.error('Failed to delete message');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 mt-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Contact Submissions</h2>
          <p className="text-gray-500 mt-1">Review messages sent by users from the Contact Us page.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
        </div>
      ) : contacts.length === 0 ? (
        <div className="bg-white p-12 rounded-xl text-center border border-gray-100 shadow-sm">
          <p className="text-gray-500 text-lg">No contact submissions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contacts.map((contact) => (
            <div key={contact.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">{contact.name}</h3>
                  <a href={`mailto:${contact.email}`} className="text-sm text-blue-600 hover:underline">{contact.email}</a>
                </div>
                <button 
                  onClick={() => handleDelete(contact.id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Delete message"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap h-32 overflow-y-auto">
                {contact.message}
              </div>
              <div className="mt-4 text-xs text-gray-400 text-right">
                {new Date(contact.createdAt).toLocaleDateString()} at {new Date(contact.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactInfo;
