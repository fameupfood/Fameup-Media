import React from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import { ShieldCheck, TrendingUp, Users, DollarSign, Zap, Briefcase, Award, CheckCircle, Download } from 'lucide-react';

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <div className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Influence for</span>{' '}
                  <span className="block text-indigo-600 xl:inline">Modern Brands</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  FameUpMedia connects brands with authentic creators. Launch campaigns, manage tasks, and handle payments securely in one place.
                </p>
                <div className="mt-8 sm:mt-10 sm:flex sm:justify-center lg:justify-start gap-4 flex-wrap">
                  <Link to="/register" className="w-full sm:w-auto flex items-center justify-center px-8 py-3 border border-transparent text-base font-bold rounded-full text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                    Join as Brand
                  </Link>
                  <Link to="/register" className="w-full sm:w-auto mt-3 sm:mt-0 flex items-center justify-center px-8 py-3 border-2 border-gray-900 text-base font-bold rounded-full text-gray-900 bg-transparent hover:bg-gray-900 hover:text-white md:py-4 md:text-lg transition-all">
                    Join as Influencer
                  </Link>
                  <a 
                    href="https://github.com/fameupfood/fameupmedia-app/releases/download/v1.0/fameupmedia.apk"
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="w-full sm:w-auto mt-3 sm:mt-0 flex items-center justify-center px-8 py-3 border border-indigo-200 text-base font-bold rounded-full text-indigo-700 bg-indigo-50 hover:bg-indigo-100 md:py-4 md:text-lg transition-all"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download App
                  </a>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-gray-50 flex items-center justify-center">
            {/* Abstract Graphic Representation */}
            <div className="relative w-full h-full bg-gray-900 overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full opacity-20 filter blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full opacity-10 filter blur-3xl transform -translate-x-1/3 translate-y-1/3"></div>
                
                <div className="relative z-10 flex flex-col justify-center h-full p-12">
                   <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 shadow-2xl max-w-md mx-auto transform rotate-1">
                      <div className="flex items-center gap-4 mb-4">
                         <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold"><Users/></div>
                         <div>
                            <p className="text-white font-bold">New Collab Request</p>
                            <p className="text-indigo-200 text-sm">Nike India wants to collaborate</p>
                         </div>
                      </div>
                      <div className="space-y-2">
                         <div className="h-2 bg-white/20 rounded w-full"></div>
                         <div className="h-2 bg-white/20 rounded w-3/4"></div>
                      </div>
                      <div className="mt-4 flex gap-2">
                         <div className="flex-1 py-2 bg-indigo-600 rounded text-center font-bold text-xs text-white">Accept</div>
                         <div className="flex-1 py-2 bg-white/10 rounded text-center font-bold text-xs text-white">Decline</div>
                      </div>
                   </div>
                </div>
            </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-base text-indigo-500 font-bold tracking-wide uppercase">Why FameUp?</h2>
                <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                    A Platform Built on Trust
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-indigo-200 transition-all hover:shadow-lg">
                    <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
                        <Briefcase className="w-7 h-7 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">For Brands</h3>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Access verified influencers</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Secure payment protection</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Detailed performance reports</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Direct campaign management</li>
                    </ul>
                </div>

                <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-indigo-500/50 transition-all hover:shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 opacity-10 rounded-full filter blur-2xl"></div>
                    <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center mb-6 relative z-10">
                        <Users className="w-7 h-7 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 relative z-10">For Influencers</h3>
                    <ul className="space-y-3 text-gray-400 relative z-10">
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-400 mr-2 shrink-0"/>Guaranteed payouts on work</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-400 mr-2 shrink-0"/>Work with premium brands</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-400 mr-2 shrink-0"/>Build your portfolio</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-400 mr-2 shrink-0"/>Grow via SMM tools</li>
                    </ul>
                </div>

                <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-indigo-200 transition-all hover:shadow-lg">
                    <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
                        <ShieldCheck className="w-7 h-7 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">The Promise</h3>
                    <ul className="space-y-3 text-gray-600">
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>No hidden fees</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Manual admin verification</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Real-time support</li>
                        <li className="flex items-start"><CheckCircle className="w-5 h-5 text-indigo-500 mr-2 shrink-0"/>Data privacy guaranteed</li>
                    </ul>
                </div>
            </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base text-indigo-500 font-bold tracking-wide uppercase">Workflow</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              How FameUp Works
            </p>
          </div>

          <div className="relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gray-200 -z-0"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="flex flex-col items-center text-center relative z-10">
                <div className="flex items-center justify-center h-24 w-24 rounded-full bg-white border-4 border-indigo-400 shadow-lg mb-6">
                  <span className="text-3xl font-extrabold text-indigo-500">1</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Create & Post</h3>
                <p className="text-gray-500 px-4">
                  Brands define campaign goals, budget, and requirements, then launch to our curated network.
                </p>
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="flex items-center justify-center h-24 w-24 rounded-full bg-white border-4 border-indigo-400 shadow-lg mb-6">
                  <span className="text-3xl font-extrabold text-indigo-500">2</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Connect & Approve</h3>
                <p className="text-gray-500 px-4">
                  Influencers apply. Brands review profiles and approve the best fits for the job.
                </p>
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="flex items-center justify-center h-24 w-24 rounded-full bg-white border-4 border-indigo-400 shadow-lg mb-6">
                  <span className="text-3xl font-extrabold text-indigo-500">3</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Execute & Earn</h3>
                <p className="text-gray-500 px-4">
                  Influencers submit work links. Brands approve. Secure payments are released instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-indigo-600 opacity-10 pattern-dots"></div>
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Ready to elevate your game?</span>
            <span className="block text-indigo-400 mt-2">Join the network today.</span>
          </h2>
          <div className="mt-8 flex justify-center gap-4">
             <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-full text-gray-900 bg-white hover:bg-gray-100 transition-all shadow-lg">
               Get Started Now
             </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}