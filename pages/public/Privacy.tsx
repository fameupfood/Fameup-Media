import React from 'react';
import PublicLayout from '../../components/PublicLayout';

export default function Privacy() {
  return (
    <PublicLayout>
      <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
          <p className="text-gray-500 text-sm mb-8">Effective Date: October 2023</p>

          <div className="prose prose-indigo max-w-none text-gray-600 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">1. Data We Collect</h2>
              <p>To provide our services, we collect the following information:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Personal Information:</strong> Name, email address, phone number.</li>
                <li><strong>Profile Data:</strong> Social media handles, bio, follower counts.</li>
                <li><strong>Financial Data:</strong> Transaction history, withdrawal details (UPI IDs, Bank info). Note: We do not store credit card numbers; these are handled by our secure payment gateway partners.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">2. How We Use Your Data</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To verify your identity and prevent fraud.</li>
                <li>To facilitate payments and campaign management.</li>
                <li>To improve our platform features and user experience.</li>
                <li>To communicate with you regarding support or updates.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">3. Data Sharing</h2>
              <p>
                We do not sell your personal data. We may share data with:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Service Providers:</strong> Payment gateways (Razorpay/Stripe), email services.</li>
                <li><strong>Legal Authorities:</strong> If required by law or to protect our rights.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">4. Data Security</h2>
              <p>
                We implement industry-standard security measures, including encryption and secure server infrastructure, to protect your data from unauthorized access.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">5. Cookies</h2>
              <p>
                We use cookies to maintain your session and preference settings. You can control cookie settings through your browser.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">6. Your Rights</h2>
              <p>
                You have the right to request access to your data or request deletion of your account. Please contact contact@fameupmedia.com for such requests.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}