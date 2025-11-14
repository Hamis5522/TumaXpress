import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
    onLogin: (email: string, password: string, rememberMe: boolean) => void;
    onNavigateRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigateRegister }) => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [rememberMe, setRememberMe] = useState<boolean>(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(email, password, rememberMe);
    };

    return (
        <div className="min-h-[calc(100vh-150px)] flex items-center justify-center">
            <div className="max-w-md w-full bg-white/60 backdrop-blur-md border border-white/30 p-8 rounded-xl shadow-lg animate-fade-in">
                <div className="text-center mb-8">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-primary mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <h1 className="font-display text-4xl font-extrabold glass-text mt-2">TumaXpress</h1>
                    <p className="text-slate-600 mt-2">Please sign in to continue</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold text-slate-600 mb-2">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200"
                            placeholder="e.g., admin@tumaxpress.app"
                            required
                        />
                         <p className="text-xs text-slate-500 mt-1">Hint: Try 'super@tumaxpress.app', 'admin@tumaxpress.app', 'john@driver.app', or 'emma@sender.app' (pw: password123).</p>
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-semibold text-slate-600 mb-2">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 text-primary focus:ring-primary border-slate-300 rounded"
                            />
                            <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700">
                                Remember me
                            </label>
                        </div>
                    </div>

                    <button type="submit" className="w-full py-3 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg">
                        Sign In
                    </button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-sm text-slate-600">
                        Don't have an account?{' '}
                        <button onClick={onNavigateRegister} className="font-semibold text-primary hover:underline">
                            Register here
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

export default Login;