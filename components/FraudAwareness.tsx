import React from 'react';

// Icons for different sections
const ShieldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.417l5.611-1.573a8.956 8.956 0 016.782 0l5.611 1.573A12.02 12.02 0 0021 5.984a11.955 11.955 0 01-2.382-1.002z" /></svg>;
const AlertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-warning-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const ReportIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-error-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;

const NoticeSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <div className="flex items-center space-x-4 mb-4">
            {icon}
            <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        </div>
        <div className="space-y-3 text-slate-600">
            {children}
        </div>
    </div>
);

const InfoPoint: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-start space-x-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <p>{children}</p>
    </div>
);


const FraudAwareness: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">Fraud Awareness & Security</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">Your security is our priority. Please read this notice carefully to protect yourself from fraud.</p>
            </header>

            <NoticeSection title="Protect Yourself" icon={<ShieldIcon />}>
                <InfoPoint>
                    <strong>Never share your Pickup Code.</strong> This code is secret and should only be known by the intended receiver.
                </InfoPoint>
                <InfoPoint>
                    <strong>We will NEVER ask for your PINs or passwords.</strong> TumaXpress will never call, SMS, or email you to ask for your password, OTPs, or Mobile Money PIN.
                </InfoPoint>
                <InfoPoint>
                    <strong>Pay only through the app.</strong> All official payments are processed securely within the TumaXpress app. Do not send money directly to drivers or individuals claiming to be staff.
                </InfoPoint>
                 <InfoPoint>
                    <strong>Be wary of unexpected communication.</strong> If you receive a call or message about your shipment that seems suspicious, always check the status in the app first before responding.
                </InfoPoint>
                 <InfoPoint>
                    <strong>Inspect your package on delivery.</strong> Before the driver leaves, check your package to ensure it is in good condition and hasn't been tampered with.
                </InfoPoint>
            </NoticeSection>
            
            <NoticeSection title="Common Scams to Watch For" icon={<AlertIcon />}>
                 <InfoPoint>
                    <strong>Phishing:</strong> Scammers create fake websites or send emails that look like they're from TumaXpress to steal your login details. Always double-check the website URL is correct.
                </InfoPoint>
                 <InfoPoint>
                    <strong>Overpayment Scams:</strong> A person might claim they've overpaid you for a service and ask for a refund. All legitimate transactions are handled via the app's wallet.
                </InfoPoint>
                 <InfoPoint>
                    <strong>Fake Customer Support:</strong> Fraudsters may post fake support numbers online. Only use the official contact methods provided within our app.
                </InfoPoint>
            </NoticeSection>
            
             <NoticeSection title="What To Do If You Suspect Fraud" icon={<ReportIcon />}>
                 <InfoPoint>
                    <strong>Do not respond</strong> to the suspicious person or message. Do not click any links.
                </InfoPoint>
                 <InfoPoint>
                    <strong>Contact us immediately.</strong> Use the official "Call Support" button in the app or the contact details in the support section of the side menu.
                </InfoPoint>
                <InfoPoint>
                    <strong>Report the incident</strong> to the relevant authorities, like the police, especially if you have lost money.
                </InfoPoint>
            </NoticeSection>
            
            <div className="text-center text-slate-500 py-4">
                <p className="font-semibold">Stay vigilant and ship safely with TumaXpress.</p>
            </div>
            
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

export default FraudAwareness;