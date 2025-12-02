import React, { useState } from 'react';

interface AccordionItemProps {
    title: string;
    children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-slate-200">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left py-4 px-2"
                aria-expanded={isOpen}
            >
                <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-6 w-6 text-primary transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-screen' : 'max-h-0'}`}
            >
                <div className="p-4 pt-0 text-slate-600 prose prose-sm max-w-none">
                    {children}
                </div>
            </div>
        </div>
    );
};

const HelpCenter: React.FC = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header className="text-center">
                <h1 className="text-4xl font-extrabold text-slate-800">Help Center & FAQ</h1>
                <p className="mt-2 text-slate-600 max-w-2xl mx-auto">
                    Find answers to common questions about TumaXpress.
                </p>
            </header>

            <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
                <AccordionItem title="How does TumaXpress work?">
                    <p>TumaXpress makes sending parcels easy. Here's the simple process:</p>
                    <ol>
                        <li>Go to the "Send" tab and describe your package.</li>
                        <li>Our AI instantly gives you a price and suggests the best way to package your item.</li>
                        <li>Pay securely within the app using Mobile Money or a card.</li>
                        <li>You will receive a unique Tracking ID and a secret Pickup Code for the receiver.</li>
                        <li>Drop off your package at one of our designated service points.</li>
                        <li>Track your package in real-time until the receiver collects it using their Pickup Code.</li>
                    </ol>
                </AccordionItem>
                 <AccordionItem title="How is the price calculated?">
                    <p>Our pricing is transparent and based on several factors:</p>
                    <ul>
                        <li><strong>Distance:</strong> The distance between the origin and destination towns.</li>
                        <li><strong>Package Size:</strong> We categorize packages as small, medium, or large.</li>
                        <li><strong>Service Level:</strong> Choose between Standard or Express for faster delivery.</li>
                        <li><strong>Extra Services:</strong> Surcharges may apply for fragile items or home delivery options.</li>
                    </ul>
                </AccordionItem>
                <AccordionItem title="What can I send?">
                    <p>You can send most general items like documents, clothes, electronics, and books. However, there are some restrictions. Prohibited items include:</p>
                     <ul>
                        <li>Illegal substances, weapons, or explosives.</li>
                        <li>Flammable liquids or materials.</li>
                        <li>Live animals.</li>
                        <li>Cash or currency.</li>
                    </ul>
                    <p>Please refer to our Terms of Service for a complete list of prohibited items.</p>
                </AccordionItem>
                 <AccordionItem title="How do I track my package?">
                    <p>Tracking your package is simple. Go to the "Track" tab in the app's main header or on the home page. Enter the Tracking ID you received when you created the shipment. You will be able to see the current status of your package, and if it's in transit, you can view the driver's live location on a map.</p>
                </AccordionItem>
                 <AccordionItem title="What happens if my package is lost or damaged?">
                    <p>We take the safety of your items very seriously. In the rare event that something goes wrong:</p>
                    <ul>
                        <li><strong>Damaged Items:</strong> If your package arrives damaged, you can raise a dispute directly from the tracking page within 24 hours of delivery. Our support team will investigate.</li>
                        <li><strong>Lost Items:</strong> If your package is significantly delayed or seems to be lost, you can use the "Report Package as Lost" button on the tracking page. This will trigger an immediate investigation from our support team to locate your item.</li>
                    </ul>
                </AccordionItem>
                <AccordionItem title="How do I become a driver?">
                    <p>We're always looking for reliable drivers to join our network! To register, download the app and select "Driver" as your role during the sign-up process. You will need to provide:</p>
                     <ul>
                        <li>Your vehicle's license plate number.</li>
                        <li>A clear photo of your National ID or Driver's Permit.</li>
                        <li>A clear photo of yourself for your profile.</li>
                    </ul>
                    <p>Once you submit your application, our team will review it. Upon verification, your account will be activated, and you can start accepting shipments that match your routes.</p>
                </AccordionItem>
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

export default HelpCenter;
