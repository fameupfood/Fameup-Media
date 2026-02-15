
import React from 'react';
import PublicLayout from '../../components/PublicLayout';

export default function Terms() {
  return (
    <PublicLayout>
      <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms & Conditions</h1>
          <p className="text-gray-500 text-sm mb-8">Last Updated: October 2023</p>

          <div className="prose prose-indigo max-w-none text-gray-600 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">1. Introduction</h2>
              <p>
                Welcome to FameUpMedia. By accessing or using our platform, you agree to be bound by these Terms and Conditions. 
                If you do not agree, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">2. User Accounts</h2>
              <p>
                You must be at least 18 years old to create an account. You are responsible for maintaining the confidentiality 
                of your login credentials. FameUpMedia is not liable for any loss resulting from unauthorized access to your account.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">3. Campaign & Payment Policy</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Campaign Creation:</strong> Brands must submit proof of payment for the full campaign budget before the campaign goes live.</li>
                <li><strong>Payment Release:</strong> Funds are verified by Admin and released to the influencer only after the brand and admin approve the submitted work.</li>
                <li><strong>Disputes:</strong> In case of a dispute, FameUpMedia Admin reserves the right to arbitrate and decide the final outcome based on evidence provided.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">4. SMM Services</h2>
              <p>
                Our Social Media Marketing (SMM) panel connects to third-party providers. While we strive for high quality, 
                we do not guarantee specific retention rates or engagement permanence as these depend on the respective social media platforms' algorithms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">5. Prohibited Conduct</h2>
              <p>Users may not:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Submit fake proof of work or manipulated screenshots.</li>
                <li>Use the platform for illegal activities or harassment.</li>
                <li>Attempt to submit false payment proofs (UTR).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">6. Limitation of Liability</h2>
              <p>
                FameUpMedia provides the platform "as is". We are not liable for any indirect, incidental, or consequential damages 
                arising from your use of the service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-2">7. Contact</h2>
              <p>
                For legal inquiries, please contact us at <span className="font-medium text-indigo-600">legal@fameupmedia.com</span>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
