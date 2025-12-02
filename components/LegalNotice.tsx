import React from 'react';

const LegalNoticeSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">{title}</h2>
        <div className="space-y-3 text-slate-600 prose prose-sm max-w-none">
            {children}
        </div>
    </div>
);


const LegalNotice: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">Legal Notice</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">Information provided in accordance with legal requirements.</p>
            </header>

            <LegalNoticeSection title="Company Information">
                <p>
                    <strong>TumaXpress Platform Ltd.</strong><br />
                    123 Innovation Drive<br />
                    Kampala, Uganda
                </p>
                <p>
                    <strong>Represented by:</strong> The Board of Directors<br />
                    <strong>Contact:</strong> <a href="mailto:legal@tumaxpress.app" className="text-primary">legal@tumaxpress.app</a><br />
                    <strong>Registration Number:</strong> 123456789
                </p>
            </LegalNoticeSection>

            <LegalNoticeSection title="Terms of Use">
               <p>
                    By accessing and using the TumaXpress application ("Service"), you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services. Any participation in this service will constitute acceptance of this agreement.
               </p>
            </LegalNoticeSection>
            
            <LegalNoticeSection title="Disclaimer of Liability">
               <p>
                    The materials on the TumaXpress application are provided 'as is'. TumaXpress makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties, including without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
               </p>
               <p>
                    TumaXpress is a technology platform that connects users (senders) with independent third-party transport providers (drivers). TumaXpress does not provide transportation services and is not a transportation carrier. It is up to the third-party transportation provider to offer transportation services which may be scheduled through use of the application. TumaXpress offers information and a method to obtain such third-party transportation services, but does not and does not intend to provide transportation services or act in any way as a transportation carrier, and has no responsibility or liability for any transportation services provided to you by such third parties.
               </p>
            </LegalNoticeSection>

            <LegalNoticeSection title="Copyright Notice">
                <p>
                    &copy; {new Date().getFullYear()} TumaXpress Platform Ltd. All rights reserved.
                </p>
                <p>
                    The content, organization, graphics, design, compilation, and other matters related to the TumaXpress application are protected under applicable copyrights and other proprietary laws. The copying, redistribution, use or publication by you of any such matters or any part of the application is strictly prohibited.
                </p>
            </LegalNoticeSection>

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

export default LegalNotice;