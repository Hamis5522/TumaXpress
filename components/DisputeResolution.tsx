import React from 'react';

const DisputeSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">{title}</h2>
        <div className="space-y-3 text-slate-600 prose prose-sm max-w-none">
            {children}
        </div>
    </div>
);


const DisputeResolution: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">Dispute Resolution Policy</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">A fair and transparent process for resolving issues.</p>
            </header>

            <DisputeSection title="1. Overview">
                <p>
                   TumaXpress is committed to providing a reliable platform for all users. We understand that disputes may occasionally arise between Senders, Receivers, and Drivers. This policy outlines the procedure for raising and resolving such disputes. Our goal is to facilitate a fair, transparent, and efficient resolution process.
                </p>
            </DisputeSection>

            <DisputeSection title="2. Raising a Dispute">
               <p>
                   A user (Sender or Receiver) can raise a dispute for a shipment directly through the TumaXpress application within 24 hours of the shipment being marked as "Delivered". Disputes may be raised for reasons including, but not limited to:
                </p>
                 <ul>
                    <li>The package was damaged upon arrival.</li>
                    <li>The contents of the package are incorrect or missing.</li>
                    <li>The package was never received despite being marked as delivered.</li>
                </ul>
                <p>
                    When a dispute is raised, the payment for that shipment is automatically moved to a "Disputed" status and held in escrow until the dispute is resolved.
                </p>
            </DisputeSection>
            
            <DisputeSection title="3. Investigation Process">
               <p>
                    Once a dispute is raised, a case file is opened and assigned to a TumaXpress Support Agent. The agent will review the shipment details, tracking history, and any notes provided. The agent will then contact both the Sender and the Driver to gather information and evidence (such as photos of the package).
                </p>
                <p>
                    Our support team aims to investigate and make an initial assessment within 48 business hours.
                </p>
            </DisputeSection>

            <DisputeSection title="4. Resolution">
                <p>
                    Based on the investigation, the Support Agent, under the supervision of a Country Admin, will make a determination. The resolution may result in one of the following outcomes:
                </p>
                <ul>
                    <li>
                        <strong>Resolution in favor of the Sender/Receiver:</strong> The payment held in escrow will be refunded to the Sender's original payment method. This typically occurs in cases of non-delivery or significant damage where the driver is found to be at fault.
                    </li>
                    <li>
                        <strong>Resolution in favor of the Driver:</strong> The payment held in escrow will be released to the Driver's wallet. This typically occurs if the dispute is found to be invalid or if the driver provided sufficient evidence of proper delivery.
                    </li>
                    <li>
                        <strong>Partial Resolution:</strong> In some cases, a partial refund or credit may be offered as a resolution.
                    </li>
                </ul>
                <p>
                    The decision made by the TumaXpress Admin team is final and binding.
                </p>
            </DisputeSection>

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

export default DisputeResolution;