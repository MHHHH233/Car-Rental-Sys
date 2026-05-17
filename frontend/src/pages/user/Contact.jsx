import React, { useState, useEffect } from "react";
import Footers from "../../components/Footer";
import { toast } from "react-hot-toast";
import { BsEnvelope, BsTelephone, BsGeoAlt } from "react-icons/bs";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [socialMedia, setSocialMedia] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
    fetch(`${BASE_URL}/api/social-media`)
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          setSocialMedia(data.data);
        }
      })
      .catch(err => console.error("Error fetching social media data:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || '';
      const response = await fetch(`${BASE_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || "Message sent successfully!");
        setFormData({ name: "", email: "", message: "" });
      } else {
        toast.error(result.errors?.[0] || "Failed to send message.");
      }
    } catch (error) {
      toast.error("An error occurred while sending your message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-gray-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8 mt-[100px] font-sans">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl tracking-tight">
              Get in Touch
            </h1>
            <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
              Have a question about renting a car? Want to leave feedback? Send us a message and our team will get back to you as soon as possible.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              
              {/* Contact Information Sidebar */}
              <div className="bg-black p-10 lg:p-16 text-white flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-8">Contact Information</h3>
                  <div className="space-y-8">
                    {socialMedia.phoneNumber && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1">
                          <BsTelephone className="h-6 w-6 text-gray-300" />
                        </div>
                        <div className="ml-4">
                          <p className="text-base font-medium">Phone</p>
                          <p className="mt-1 text-gray-400">{socialMedia.phoneNumber}</p>
                        </div>
                      </div>
                    )}

                    {socialMedia.email && (
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-1">
                          <BsEnvelope className="h-6 w-6 text-gray-300" />
                        </div>
                        <div className="ml-4">
                          <p className="text-base font-medium">Email</p>
                          <p className="mt-1 text-gray-400">{socialMedia.email}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start">
                      <div className="flex-shrink-0 mt-1">
                        <BsGeoAlt className="h-6 w-6 text-gray-300" />
                      </div>
                      <div className="ml-4">
                        <p className="text-base font-medium">Office Location</p>
                        <p className="mt-1 text-gray-400">123 Car Rental Ave<br />Casablanca, Morocco</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-16 pt-8 border-t border-gray-800">
                  <p className="text-gray-400 text-sm">
                    Our support team is available Monday to Saturday, 9am to 6pm.
                  </p>
                </div>
              </div>

              {/* Contact Form */}
              <div className="p-10 lg:p-16">
                <h3 className="text-2xl font-bold text-gray-900 mb-8">Send us a message</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="block w-full px-5 py-4 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-black focus:border-black transition-colors"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="block w-full px-5 py-4 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-black focus:border-black transition-colors"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Message
                    </label>
                    <textarea
                      name="message"
                      id="message"
                      rows="5"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      className="block w-full px-5 py-4 text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:ring-black focus:border-black transition-colors resize-none"
                      placeholder="How can we help you?"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-4 px-8 border border-transparent rounded-xl shadow-md text-base font-bold text-white bg-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? "Sending..." : "Send Message"}
                  </button>
                </form>
              </div>

            </div>
          </div>
        </div>
      </div>
      <Footers />
    </>
  );
}

export default Contact;
