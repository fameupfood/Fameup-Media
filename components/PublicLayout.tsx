
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Instagram, Twitter, Youtube, Facebook, Linkedin, Mail, Download, BadgeCheck } from 'lucide-react';

export default function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-gray-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-extrabold text-indigo-600 tracking-tight">FameUp<span className="text-gray-900">.</span></Link>
            </div>
            
            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors text-sm uppercase tracking-wide">Home</Link>
              <Link to="/verified-creators" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors text-sm uppercase tracking-wide flex items-center">
                  <BadgeCheck className="w-4 h-4 mr-1 text-blue-500" /> Verified Creators
              </Link>
              <Link to="/about" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors text-sm uppercase tracking-wide">About Us</Link>
              <Link to="/blog" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors text-sm uppercase tracking-wide">Blog</Link>
              
              {user ? (
                <Link to="/dashboard" className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-bold hover:bg-indigo-700 transition-all shadow-md transform hover:-translate-y-0.5">
                  Dashboard
                </Link>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-gray-900 font-bold hover:text-indigo-600 transition-colors">Login</Link>
                  <Link to="/register" className="bg-gray-900 text-white px-6 py-2.5 rounded-full font-bold hover:bg-black transition-all shadow-lg transform hover:-translate-y-0.5">
                    Join Now
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600 hover:text-indigo-600 p-2">
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600" onClick={() => setIsMenuOpen(false)}>Home</Link>
              <Link to="/verified-creators" className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center" onClick={() => setIsMenuOpen(false)}>
                  <BadgeCheck className="w-5 h-5 mr-2 text-blue-500" /> Verified Creators
              </Link>
              <Link to="/about" className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600" onClick={() => setIsMenuOpen(false)}>About Us</Link>
              <Link to="/blog" className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600" onClick={() => setIsMenuOpen(false)}>Blog</Link>
              <div className="pt-4 border-t border-gray-100 mt-2">
                 {user ? (
                    <Link to="/dashboard" className="block w-full text-center bg-indigo-600 text-white px-5 py-3 rounded-lg font-bold" onClick={() => setIsMenuOpen(false)}>Go to Dashboard</Link>
                 ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <Link to="/login" className="block w-full text-center border border-gray-300 text-gray-700 px-5 py-3 rounded-lg font-bold" onClick={() => setIsMenuOpen(false)}>Login</Link>
                        <Link to="/register" className="block w-full text-center bg-gray-900 text-white px-5 py-3 rounded-lg font-bold" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
                    </div>
                 )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8 border-t-4 border-indigo-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-3xl font-extrabold text-white mb-4 tracking-tight">FameUp<span className="text-indigo-400">Media</span></h3>
              <p className="text-gray-400 max-w-sm mb-6 leading-relaxed">
                The ecosystem connecting elite brands with influential creators. 
                Experience transparency, security, and growth.
              </p>
              <div className="flex space-x-5">
                <a href="https://instagram.com/fameupmedia" target="_blank" className="text-gray-400 hover:text-indigo-400 transition-colors"><Instagram className="w-5 h-5"/></a>
                <a href="https://twitter.com/fameupmedia" target="_blank" className="text-gray-400 hover:text-indigo-400 transition-colors"><Twitter className="w-5 h-5"/></a>
                <a href="https://facebook.com/fameupmedia" target="_blank" className="text-gray-400 hover:text-indigo-400 transition-colors"><Facebook className="w-5 h-5"/></a>
                <a href="https://linkedin.com/company/fameupmedia" target="_blank" className="text-gray-400 hover:text-indigo-400 transition-colors"><Linkedin className="w-5 h-5"/></a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold mb-6 text-indigo-400 uppercase tracking-wider text-xs">Platform</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/verified-creators" className="hover:text-white transition-colors">Verified Creators</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold mb-6 text-indigo-400 uppercase tracking-wider text-xs">Legal & Contact</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li className="pt-2 flex items-center text-sm">
                  <Mail className="w-4 h-4 mr-2 text-indigo-400"/>
                  <a href="mailto:contact@fameupmedia.com" className="hover:text-white">contact@fameupmedia.com</a>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} FameUpMedia. All rights reserved.</p>
            <p className="mt-2 md:mt-0">Influencer Marketing Platform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
