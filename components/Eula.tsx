import React from 'react';

const EulaSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">{title}</h2>
        <div className="space-y-3 text-slate-600 prose prose-sm max-w-none">
            {children}
        </div>
    </div>
);


const Eula: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">End-User License Agreement (EULA)</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">Last updated: {new Date().toLocaleDateString()}</p>
            </header>

            <EulaSection title="1. Agreement to Terms">
                <p>
                    This End-User License Agreement ("EULA") is a legal agreement between you and TumaXpress Platform Ltd. This EULA governs your acquisition and use of our TumaXpress software ("Software") directly from TumaXpress or indirectly through a TumaXpress authorized reseller or distributor.
                </p>
                <p>
                    Please read this EULA carefully before completing the installation process and using the TumaXpress software. It provides a license to use the TumaXpress software and contains warranty information and liability disclaimers. By installing and/or using the TumaXpress software, you are confirming your acceptance of the Software and agreeing to become bound by the terms of this EULA.
                </p>
            </EulaSection>

            <EulaSection title="2. License Grant">
               <p>
                    TumaXpress hereby grants you a personal, non-transferable, non-exclusive licence to use the TumaXpress software on your devices in accordance with the terms of this EULA. You are permitted to load the TumaXpress software (for example on a mobile phone or tablet) under your control. You are responsible for ensuring your device meets the minimum requirements of the TumaXpress software.
               </p>
            </EulaSection>
            
            <EulaSection title="3. Restrictions">
               <p>You are not permitted to:</p>
                <ul>
                    <li>Edit, alter, modify, adapt, translate or otherwise change the whole or any part of the Software nor permit the whole or any part of the Software to be combined with or become incorporated in any other software, nor decompile, disassemble or reverse engineer the Software or attempt to do any such things.</li>
                    <li>Reproduce, copy, distribute, resell or otherwise use the Software for any commercial purpose.</li>
                    <li>Allow any third party to use the Software on behalf of or for the benefit of any third party.</li>
                    <li>Use the Software in any way which breaches any applicable local, national or international law.</li>
                </ul>
            </EulaSection>

            <EulaSection title="4. Termination">
                <p>
                    This EULA is effective from the date you first use the Software and shall continue until terminated. You may terminate it at any time upon written notice to TumaXpress. It will also terminate immediately if you fail to comply with any term of this EULA. Upon such termination, the licenses granted by this EULA will immediately terminate and you agree to stop all access and use of the Software.
                </p>
            </EulaSection>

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

export default Eula;