import React from 'react';

const PrivacySection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">{title}</h2>
        <div className="space-y-3 text-slate-600 prose prose-sm max-w-none">
            {children}
        </div>
    </div>
);


const PrivacyStatement: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">Privacy Statement</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">Your privacy is important to us. Last updated: {new Date().toLocaleDateString()}</p>
            </header>

            <PrivacySection title="1. Introduction">
                <p>
                    TumaXpress Platform Ltd. ("we," "our," or "us") is committed to protecting your privacy. This Privacy Statement explains how your personal information is collected, used, and disclosed by TumaXpress. This Privacy Statement applies to our application named TumaXpress, and its associated subdomains (collectively, our "Service"). By accessing or using our Service, you signify that you have read, understood, and agree to our collection, storage, use, and disclosure of your personal information as described in this Privacy Statement and our Terms of Service.
                </p>
            </PrivacySection>

            <PrivacySection title="2. Information We Collect">
               <p>
                    We collect information from you when you visit our service, register, place an order, subscribe to our newsletter, respond to a survey or fill out a form. Such information may include:
                </p>
                <ul>
                    <li>Name / Username</li>
                    <li>Phone Numbers</li>
                    <li>Email Addresses</li>
                    <li>Passwords</li>
                    <li>Mailing Addresses</li>
                    <li>Geolocation Data</li>
                    <li>Photos or other media you upload (e.g., driver verification photos)</li>
                </ul>
            </PrivacySection>
            
            <PrivacySection title="3. How We Use Your Information">
               <p>Any of the information we collect from you may be used in one of the following ways:</p>
                <ul>
                    <li>To personalize your experience (your information helps us to better respond to your individual needs).</li>
                    <li>To improve our service (we continually strive to improve our service offerings based on the information and feedback we receive from you).</li>
                    <li>To improve customer service (your information helps us to more effectively respond to your customer service requests and support needs).</li>
                    <li>To process transactions.</li>
                    <li>To send periodic emails.</li>
                </ul>
            </PrivacySection>

            <PrivacySection title="4. Your Rights">
                <p>
                    You have the right to access, update, or delete the information we have on you. Whenever made possible, you can access, update, or request deletion of your Personal Data directly within your account settings section. If you are unable to perform these actions yourself, please contact us to assist you.
                </p>
            </PrivacySection>

             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default PrivacyStatement;