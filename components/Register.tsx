
import React, { useState } from 'react';
import { User, UserRole, Country, Language } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface RegisterProps {
    onRegister: (user: Omit<User, 'id' | 'isVerified'>) => void;
    onNavigateLogin: () => void;
    initialCountry: Country;
}

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200" />
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200 bg-white/80" />
);

const MOCK_VERIFICATION_CODE = '123456';

const Register: React.FC<RegisterProps> = ({ onRegister, onNavigateLogin, initialCountry }) => {
    const { t, language: currentLang } = useLanguage();
    
    const [step, setStep] = useState<'details' | 'verify'>('details');
    // Common fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [country, setCountry] = useState<Country>(initialCountry);
    const [preferredLanguage, setPreferredLanguage] = useState<Language>(currentLang);
    
    // Verification
    const [verificationCode, setVerificationCode] = useState('');
    const [error, setError] = useState('');

    const handleDetailsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name || !email || !password || !phone) {
            setError('Please fill in all required fields.');
            return;
        }
        
        // In a real app, this would trigger an email to be sent.
        // Here, we just move to the next step.
        setStep('verify');
    };
    
    const handleVerificationSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (verificationCode !== MOCK_VERIFICATION_CODE) {
            setError('Invalid verification code. Please try again.');
            return;
        }

        const registrationData: Omit<User, 'id' | 'isVerified'> = { 
            name, 
            email, 
            password, 
            role: UserRole.SENDER, // Default to Sender, drivers removed
            country, 
            phone, 
            preferredLanguage 
        };
        
        onRegister(registrationData);
    };


    const renderDetailsForm = () => (
        <form onSubmit={handleDetailsSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.fullName')}</label>
                <Input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="John Doe" />
            </div>
             <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.emailAddress')}</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>
             <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.phoneNumber')}</label>
                <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="07XXXXXXXX" />
            </div>
             <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.password')}</label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.country')}</label>
                    <Select value={country} onChange={e => setCountry(e.target.value as Country)}>
                        {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                    </Select>
                </div>
                 <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">{t('register.preferredLanguage')}</label>
                    <Select value={preferredLanguage} onChange={e => setPreferredLanguage(e.target.value as Language)}>
                        <option value={Language.ENGLISH}>English</option>
                        <option value={Language.SWAHILI}>Kiswahili</option>
                        <option value={Language.LUGANDA}>Luganda</option>
                    </Select>
                </div>
             </div>

            {error && <p className="text-error-text bg-error-light p-3 rounded-md text-sm font-medium">{error}</p>}
            <button type="submit" className="w-full py-3 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg">
                {t('register.continue')}
            </button>
        </form>
    );

    const renderVerificationForm = () => (
         <form onSubmit={handleVerificationSubmit} className="space-y-4">
            <p className="text-slate-600 text-sm">We've sent a verification code to <span className="font-semibold">{email}</span>. Please enter it below.</p>
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Verification Code</label>
                <Input type="text" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} required placeholder="e.g., 123456" />
                <p className="text-xs text-slate-500 mt-1">Hint: The code is <span className="font-bold">123456</span>.</p>
            </div>
            {error && <p className="text-error-text bg-error-light p-3 rounded-md text-sm font-medium">{error}</p>}
            <button type="submit" className="w-full py-3 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg">
                Verify & Create Account
            </button>
        </form>
    );

    return (
        <div className="min-h-[calc(100vh-150px)] flex items-center justify-center">
            <div className="max-w-md w-full bg-white/60 backdrop-blur-md border border-white/30 p-8 rounded-xl shadow-lg animate-fade-in">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-slate-800">
                        {step === 'details' ? t('register.createAccount') : t('register.verifyEmail')}
                    </h2>
                    <p className="text-slate-600 mt-2">
                        {step === 'details' ? t('register.joinToday') : t('register.oneLastStep')}
                    </p>
                </div>
                
                {step === 'details' ? renderDetailsForm() : renderVerificationForm()}

                 <div className="text-center mt-6">
                    <p className="text-sm text-slate-600">
                        {t('register.alreadyHaveAccount')}
                        <button onClick={onNavigateLogin} className="font-semibold text-primary hover:underline">
                            {t('register.signInHere')}
                        </button>
                    </p>
                </div>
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

export default Register;
