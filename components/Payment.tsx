
import React, { useState, useMemo } from 'react';
import { Shipment } from '../types';
import { COUNTRY_DATA } from '../data/countryData';
import Loader from './Loader';

interface PaymentProps {
  shipment: Shipment;
  onPaymentSuccess: () => void;
}

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200" />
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
            <div className="space-y-4 animate-fade-in">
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
            <div className="space-y-4 animate-fade-in">
                 <div className="flex space-x-2 mb-2">
                    <div className="h-8 w-12 bg-slate-200 rounded flex items-center justify-center text-xs font-bold text-slate-500">VISA</div>
                    <div className="h-8 w-12 bg-slate-200 rounded flex items-center justify-center text-xs font-bold text-slate-500">MC</div>
                 </div>
                 <p className="text-sm text-slate-600">Enter your card details to pay <span className="font-bold">{paymentInfo.currency} {shipment.packageDetails.price.toLocaleString()}</span>. (Secure Payment via Stripe).</p>
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">Card Number</label>
                    <div className="relative">
                        <Input type="text" placeholder="**** **** **** 1234" />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 absolute right-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                    </div>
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

    if (selectedMethod === 'paypal') {
        return (
            <div className="space-y-6 text-center animate-fade-in">
                <p className="text-sm text-slate-600">You will be redirected to PayPal to complete your purchase of <span className="font-bold">{paymentInfo.currency} {shipment.packageDetails.price.toLocaleString()}</span>.</p>
                <button 
                    type="button"
                    className="w-full py-3 bg-[#FFC439] text-[#003087] font-bold rounded-full shadow hover:bg-[#F4BB35] transition flex items-center justify-center space-x-2"
                    onClick={handlePayment}
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.946 5.05-4.336 5.05-7.116 5.05h-2.14c-.535 0-.977.387-1.052.916l-1.632 10.372a.64.64 0 0 1-.633.54z"/></svg>
                    <span>Pay with PayPal</span>
                </button>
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
                 <p className="text-xs font-bold text-slate-500 uppercase mb-2">Mobile Money</p>
                 {paymentInfo.paymentMethods.map(method => (
                    <button key={method.id} onClick={() => setSelectedMethod(method.id)} className={getButtonClass(method.id)}>
                        {method.iconUrl && <img src={method.iconUrl} alt={method.name} className="h-8 w-auto mr-3 object-contain" />}
                        {method.name}
                    </button>
                 ))}
                
                <p className="text-xs font-bold text-slate-500 uppercase mb-2 mt-4">Online Payment</p>
                <button onClick={() => setSelectedMethod('card')} className={getButtonClass('card')}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Credit / Debit Card (Stripe)
                </button>
                <button onClick={() => setSelectedMethod('paypal')} className={getButtonClass('paypal')}>
                     <svg className="h-6 w-6 mr-4 text-[#003087]" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.946 5.05-4.336 5.05-7.116 5.05h-2.14c-.535 0-.977.387-1.052.916l-1.632 10.372a.64.64 0 0 1-.633.54z"/></svg>
                    PayPal
                </button>
            </div>
            {/* Right side: Form */}
            <div className="bg-white/50 p-6 rounded-lg border h-full">
                {renderPaymentForm()}
            </div>
        </div>

        {selectedMethod !== 'paypal' && (
            <div className="mt-8 border-t pt-6 text-center">
                <button 
                    onClick={handlePayment} 
                    disabled={isProcessing}
                    className="w-full md:w-1/2 py-4 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover disabled:bg-slate-400 transition-all duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-primary/50 flex items-center justify-center mx-auto"
                >
                    {isProcessing ? <><Loader /> Processing...</> : `Pay ${paymentInfo.currency} ${shipment.packageDetails.price.toLocaleString()}`}
                </button>
            </div>
        )}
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
  );
};

export default Payment;
