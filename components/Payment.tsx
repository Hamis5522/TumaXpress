import React, { useState, useMemo } from 'react';
import { Shipment } from '../types';
import { COUNTRY_DATA } from '../data/countryData';
import Loader from './Loader';

interface PaymentProps {
  shipment: Shipment;
  onPaymentSuccess: () => void;
}

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200" />
);


const Payment: React.FC<PaymentProps> = ({ shipment, onPaymentSuccess }) => {
  const paymentInfo = useMemo(() => COUNTRY_DATA[shipment.country], [shipment.country]);
  const [selectedMethod, setSelectedMethod] = useState<string>(paymentInfo.paymentMethods[0]?.id ?? 'card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [phone, setPhone] = useState('');

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate API call and payment processing
    setTimeout(() => {
        setIsProcessing(false);
        onPaymentSuccess();
    }, 2500);
  };

  const getButtonClass = (method: string) => {
    const base = "w-full p-4 font-semibold text-left transition-colors rounded-lg flex items-center";
    return selectedMethod === method 
        ? `${base} bg-primary-light text-primary-text border border-primary` 
        : `${base} bg-white hover:bg-slate-50 border`;
  }
  
  const selectedProvider = useMemo(() => {
    return paymentInfo.paymentMethods.find(p => p.id === selectedMethod);
  }, [selectedMethod, paymentInfo.paymentMethods]);


  const renderPaymentForm = () => {
    // A mobile money method is selected (based on ID containing '_')
    if (selectedMethod.includes('_') && selectedProvider) {
        return (
            <div className="space-y-4">
                <p className="text-sm text-slate-600">Enter your {selectedProvider.name} phone number. A payment prompt of <span className="font-bold">{paymentInfo.currency} {shipment.packageDetails.price.toLocaleString()}</span> will be sent to your device.</p>
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">Phone Number</label>
                    <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g., 07XXXXXXXX" />
                </div>
            </div>
        );
    }
    
    if (selectedMethod === 'card') {
        return (
            <div className="space-y-4">
                 <p className="text-sm text-slate-600">Enter your card details to pay <span className="font-bold">{paymentInfo.currency} {shipment.packageDetails.price.toLocaleString()}</span>. (This is a demo, do not enter real card info).</p>
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">Card Number</label>
                    <Input type="text" placeholder="**** **** **** 1234" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-600 mb-2">Expiry (MM/YY)</label>
                        <Input type="text" placeholder="12/25" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-600 mb-2">CVC</label>
                        <Input type="text" placeholder="123" />
                    </div>
                </div>
            </div>
        );
    }
    
    return <p>Please select a payment method.</p>;
  }

  return (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in">
        <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Complete Your Payment</h2>
            <p className="text-slate-600 mt-1">You are paying for shipment <span className="font-mono text-primary">{shipment.trackingId}</span>.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left side: Method Selection */}
            <div className="space-y-3">
                 {paymentInfo.paymentMethods.map(method => (
                    <button key={method.id} onClick={() => setSelectedMethod(method.id)} className={getButtonClass(method.id)}>
                        {method.iconUrl && <img src={method.iconUrl} alt={method.name} className="h-8 w-auto mr-3 object-contain" />}
                        {method.name}
                    </button>
                 ))}
                <button onClick={() => setSelectedMethod('card')} className={getButtonClass('card')}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Credit / Debit Card
                </button>
            </div>
            {/* Right side: Form */}
            <div className="bg-white/50 p-6 rounded-lg border">
                {renderPaymentForm()}
            </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center">
            <button 
                onClick={handlePayment} 
                disabled={isProcessing}
                className="w-full md:w-1/2 py-4 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover disabled:bg-slate-400 transition-all duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-primary/50 flex items-center justify-center mx-auto"
            >
                {isProcessing ? <><Loader /> Processing...</> : `Pay ${paymentInfo.currency} ${shipment.packageDetails.price.toLocaleString()}`}
            </button>
        </div>
        <style>{`
            @keyframes fade-in {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in {
                animation: fade-in 0.4s ease-out forwards;
            }
        `}</style>
    </div>
  )
};

export default Payment;