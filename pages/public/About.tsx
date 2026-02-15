
import React from 'react';
import PublicLayout from '../../components/PublicLayout';

export default function About() {
  return (
    <PublicLayout>
      <div className="bg-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-8">About FameUpMedia</h1>
          
          <div className="prose prose-indigo prose-lg mx-auto text-gray-500 space-y-8">
            <p className="lead text-xl text-gray-700">
              FameUpMedia is India's rapidly growing influencer marketing ecosystem. We believe that every creator deserves a fair opportunity to earn, and every brand deserves transparent, measurable results.
            </p>
            
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p>
                To democratize influence. We are building a platform where micro-influencers and mega-stars alike can connect with brands securely. By removing the friction of payments and negotiation, we allow creators to focus on what they do best: creating content.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">The Problem We Solve</h2>
              <p>
                The industry is plagued by payment delays, vague contracts, and lack of trust. Influencers often struggle to get paid, and brands worry about fake metrics.
              </p>
              <ul className="list-disc pl-5 space-y-2 mt-4">
                <li><strong>For Brands:</strong> We verify applications and provide SMM tools to boost reach.</li>
                <li><strong>For Influencers:</strong> We facilitate secure payments, guaranteeing payouts upon successful delivery and admin verification.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-indigo-600">Transparency</h3>
                    <p className="text-sm">No hidden fees. Clear transaction history.</p>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-indigo-600">Security</h3>
                    <p className="text-sm">Verified payments and secure data handling.</p>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-indigo-600">Speed</h3>
                    <p className="text-sm">Real-time updates and direct payouts.</p>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-bold text-indigo-600">Innovation</h3>
                    <p className="text-sm">Integrating SMM with Influence seamlessly.</p>
                 </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
