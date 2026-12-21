// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Navbar from './components/Navbar';
import GroupsPage from './pages/GroupsPage';
import GroupDetailPage from './pages/GroupDetailPage';
import { apiRequest } from './api/client';
import logoImg from './assets/logo.png';

function MainApp({ user, userProfile, signOut }) {

    return (
        <BrowserRouter>
            <div className="h-full h-[100dvh] w-full overflow-hidden bg-slate-50 flex flex-col text-slate-900 font-sans antialiased">
                {/* Toaster thông báo toàn ứng dụng */}
                <Toaster 
                    position="top-right" 
                    toastOptions={{
                        duration: 3500,
                        style: {
                            background: '#ffffff',
                            color: '#0f172a',
                            fontSize: '13px',
                            fontWeight: 500,
                            borderRadius: '4px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                            border: '1px solid #e2e8f0',
                        },
                    }}
                />

                {/* Header thanh điều hướng */}
                <Navbar user={user} userProfile={userProfile} signOut={signOut} />

                {/* Khung nội dung chính căn giữa */}
                <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex-1 min-h-0 flex flex-col overflow-hidden">
                    {/* Định tuyến Trang (React Router DOM) */}
                    <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <Routes>
                            <Route path="/" element={<Navigate to="/groups" replace />} />
                            <Route 
                                path="/groups" 
                                element={
                                    <GroupsPage 
                                        user={user} 
                                        userProfile={userProfile}
                                    />
                                } 
                            />
                            <Route 
                                path="/groups/:groupId" 
                                element={
                                    <GroupDetailPage 
                                        user={user} 
                                        userProfile={userProfile}
                                    />
                                } 
                            />
                            <Route path="*" element={<Navigate to="/groups" replace />} />
                        </Routes>
                    </main>
                </div>
            </div>
        </BrowserRouter>
    );
}

function AuthScreen({ onAuthenticated, initialError = '' }) {
    const [mode, setMode] = useState('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(initialError);
    const [submitting, setSubmitting] = useState(false);
    const isSignUp = mode === 'register';

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        if (isSignUp && password !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }

        setSubmitting(true);
        try {
            const result = await apiRequest(`/auth/${mode}`, {
                method: 'POST',
                body: JSON.stringify({ name, email, password }),
            });
            sessionStorage.setItem('lenkeo_token', result.token);
            onAuthenticated(result.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
            <section className="w-full max-w-md bg-white border border-slate-200 rounded-sm shadow-xs p-6 sm:p-8">
                <div className="flex flex-col items-center text-center mb-6">
                    <img src={logoImg} alt="Lên Kèo" className="h-12 w-auto object-contain rounded-sm mb-3" />
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight">Trippy</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        {isSignUp ? 'Tạo tài khoản để bắt đầu lên kèo cùng nhóm.' : 'Đăng nhập để tiếp tục lên kèo cùng nhóm.'}
                    </p>
                </div>

                <div className="grid grid-cols-2 border-b border-slate-200 mb-5">
                    <button
                        type="button"
                        onClick={() => { setMode('login'); setError(''); }}
                        className={`py-2.5 text-sm font-semibold border-b-2 transition-colors ${!isSignUp ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                    >
                        Đăng nhập
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode('register'); setError(''); }}
                        className={`py-2.5 text-sm font-semibold border-b-2 transition-colors ${isSignUp ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                    >
                        Tạo tài khoản
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                    {isSignUp && (
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                            Họ và tên
                            <input
                                required
                                autoComplete="name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                placeholder="Nhập họ và tên đầy đủ..."
                                className="w-full px-3 py-2.5 text-sm font-normal border border-slate-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
                            />
                        </label>
                    )}
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                        Email
                        <input
                            required
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Nhập địa chỉ email của bạn..."
                            className="w-full px-3 py-2.5 text-sm font-normal border border-slate-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
                        />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                        Mật khẩu
                        <input
                            required
                            type="password"
                            minLength={8}
                            autoComplete={isSignUp ? 'new-password' : 'current-password'}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Nhập mật khẩu (tối thiểu 8 ký tự)..."
                            className="w-full px-3 py-2.5 text-sm font-normal border border-slate-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
                        />
                    </label>
                    {isSignUp && (
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                            Xác nhận lại mật khẩu
                            <input
                                required
                                type="password"
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                placeholder="Nhập lại mật khẩu..."
                                className="w-full px-3 py-2.5 text-sm font-normal border border-slate-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
                            />
                        </label>
                    )}
                    {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full mt-1 px-4 py-2.5 text-sm font-semibold text-white bg-brand hover:bg-brand-hover rounded-sm shadow-xs transition-colors disabled:opacity-60"
                    >
                        {submitting ? 'Đang xử lý...' : isSignUp ? 'Tạo tài khoản' : 'Đăng nhập'}
                    </button>
                </form>
            </section>
        </main>
    );
}

export default function App() {
    const [account, setAccount] = useState(null);
    const [checkingSession, setCheckingSession] = useState(
        () => Boolean(sessionStorage.getItem('lenkeo_token')),
    );
    const [sessionError, setSessionError] = useState('');

    useEffect(() => {
        const token = sessionStorage.getItem('lenkeo_token');
        if (!token) return;

        let mounted = true;
        apiRequest('/auth/me')
            .then(({ user }) => {
                if (mounted) setAccount(user);
            })
            .catch((err) => {
                if (!mounted) return;
                if (err.status === 401) sessionStorage.removeItem('lenkeo_token');
                else {
                    console.error('Không thể kiểm tra phiên đăng nhập:', err);
                    setSessionError('Không thể kết nối máy chủ. Hãy kiểm tra kết nối rồi thử đăng nhập lại.');
                }
            })
            .finally(() => {
                if (mounted) setCheckingSession(false);
            });
        return () => { mounted = false; };
    }, []);

    function signOut() {
        sessionStorage.removeItem('lenkeo_token');
        setAccount(null);
    }

    if (checkingSession) {
        return <div className="min-h-screen bg-slate-50" aria-label="Đang kiểm tra phiên đăng nhập" />;
    }
    if (!account) return <AuthScreen onAuthenticated={setAccount} initialError={sessionError} />;

    const user = {
        userId: account.id,
        username: account.email,
        signInDetails: { loginId: account.email },
    };
    const userProfile = { userId: account.id, fullName: account.name, email: account.email };
    return <MainApp user={user} userProfile={userProfile} signOut={signOut} />;
}
