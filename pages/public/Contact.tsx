import React, { useState } from 'react';
import PublicLayout from '../../components/PublicLayout';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'General Inquiry', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No backend for contact form in this scope, just UI feedback
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold text-gray-900 text-center mb-10">Get in Touch</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-2xl shadow-sm overflow-hidden">
            {/* Contact Info */}
            <div className="bg-indigo-600 p-8 text-white flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold mb-4">Contact Information</h3>
                <p className="mb-8 text-indigo-100">Fill out the form or reach us directly via email. Our team typically responds within 24 hours.</p>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Mail className="w-6 h-6 mr-3 text-indigo-300" />
                    <span>contact@fameupmedia.com</span>
                  </div>
                  <div className="flex items-start">
                    <Phone className="w-6 h-6 mr-3 text-indigo-300" />
                    <span>+91 98765 43210</span>
                  </div>
                  <div className="flex items-start">
                    <MapPin className="w-6 h-6 mr-3 text-indigo-300" />
                    <span>Bangalore, India</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 text-sm text-indigo-200">
                <p>Support Hours: Mon-Fri, 9:00 AM - 6:00 PM IST</p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="p-8">
              {submitted ? (
                <div className="h-full flex flex-col justify-center items-center text-center">
                  <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <Mail className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Message Sent!</h3>
                  <p className="text-gray-500 mt-2">Thank you for reaching out. We will get back to you shortly.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-6 text-indigo-600 hover:text-indigo-800 font-medium">Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 border p-2"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input 
                      type="email" 
                      required 
                      className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 border p-2"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                    <select 
                      className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 border p-2 bg-white"
                      value={formData.subject}
                      onChange={e => setFormData({...formData, subject: e.target.value})}
                    >
                      <option>General Inquiry</option>
                      <option>Payment Issue</option>
                      <option>Account Support</option>
                      <option>Partnership</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <textarea 
                      required 
                      rows={4}
                      className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 border p-2"
                      value={formData.message}
                      onChange={e => setFormData({...formData, message: e.target.value})}
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-indigo-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}