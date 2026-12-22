// src/components/Navbar.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Trash2, ChevronDown, Moon, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import logoMark from '../assets/logo-mark.png';
import DeleteAccountModal from './DeleteAccountModal';
import { deleteAccount } from '../api/client';

export default function Navbar({ user, userProfile, signOut, isDarkMode, onToggleTheme }) {
    const displayName = userProfile?.fullName || user?.signInDetails?.loginId || user?.username || "Thành viên";
    const userEmail = userProfile?.email || user?.signInDetails?.loginId || user?.username || "";
    const initial = (displayName || "U").charAt(0).toUpperCase();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingAccount, setDeletingAccount] = useState(false);

    const menuRef = useRef(null);

    // Đóng dropdown menu khi click ra ngoài
    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Xử lý xác nhận xóa tài khoản (tự động chuyển quyền chủ nhóm ngẫu nhiên nếu là chủ nhóm)
    async function handleConfirmDelete() {
        setDeletingAccount(true);
        try {
            await deleteAccount();
            toast.success("Đã xóa tài khoản thành công!");
            setShowDeleteModal(false);
            if (signOut) {
                signOut();
            }
        } catch (err) {
            console.error("Lỗi xóa tài khoản:", err);
            toast.error("Lỗi khi xóa tài khoản: " + err.message);
        } finally {
            setDeletingAccount(false);
        }
    }

    return (
        <header className="sticky top-0 z-40 shrink-0 border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 xl:px-8">
                {/* Logo / Brand */}
                <Link
                    to="/groups"
                    className="flex items-center gap-3 no-underline transition-opacity hover:opacity-85"
                >
                    <img
                        src={logoMark}
                        alt="Lên Kèo"
                        className="h-10 w-10 object-contain"
                    />
                    <div>
                        <span className="block text-base font-semibold leading-tight tracking-tight text-slate-950">
                            Trippy
                        </span>
                        <span className="mt-0.5 hidden text-[11px] leading-tight text-slate-500 sm:block">
                            Hẹn lịch cùng nhóm
                        </span>
                    </div>
                </Link>

                {/* Menu tài khoản người dùng */}
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                        aria-pressed={isDarkMode}
                        title={isDarkMode ? 'Giao diện sáng' : 'Giao diện tối'}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
                    >
                        {isDarkMode
                            ? <Sun className="h-4 w-4" aria-hidden="true" />
                            : <Moon className="h-4 w-4" aria-hidden="true" />}
                    </button>

                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="flex min-h-11 select-none items-center gap-2 rounded-sm bg-transparent px-2.5 text-sm text-slate-800 transition-colors hover:text-brand sm:gap-3 sm:px-3"
                            aria-expanded={isMenuOpen}
                            aria-haspopup="true"
                            aria-controls="account-menu"
                        >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand/15 bg-brand-light text-xs font-semibold text-brand">
                                {initial}
                            </div>
                            <span className="max-w-[130px] truncate font-semibold sm:max-w-[200px]" title={displayName}>
                                {displayName}
                            </span>
                            <ChevronDown
                                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                                    isMenuOpen ? 'rotate-180 text-brand' : ''
                                }`}
                            />
                        </button>

                        {/* Dropdown Menu */}
                        {isMenuOpen && (
                            <div
                                id="account-menu"
                                className="absolute right-0 top-full z-50 mt-2 w-52 animate-in fade-in zoom-in-95 rounded-sm border border-slate-200 bg-white p-1.5 text-sm shadow-[0_12px_32px_rgba(15,23,42,0.12)] duration-150"
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        if (signOut) signOut();
                                    }}
                                    className="flex min-h-10 w-full items-center gap-3 rounded-sm px-3 text-left text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                                >
                                    <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                                    <span>Đăng xuất</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        setShowDeleteModal(true);
                                    }}
                                    className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-sm border-t border-slate-100 px-3 pt-1 text-left text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                                >
                                    <Trash2 className="h-4 w-4 text-rose-500" aria-hidden="true" />
                                    <span>Xóa tài khoản</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal xác nhận xóa tài khoản */}
            <DeleteAccountModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleConfirmDelete}
                deleting={deletingAccount}
                userEmail={userEmail}
            />
        </header>
    );
}
