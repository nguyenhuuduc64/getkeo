// src/components/MembersListDropdown.jsx
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Users, ChevronDown, Clock } from 'lucide-react';
import { formatDisplayName } from '../utils/dateUtils';

export default function MembersListDropdown({
    members = [],
    ownerId = "",
    currentUserId = "",
    className = ""
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState(null);
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        function handlePointerDown(event) {
            if (
                !dropdownRef.current?.contains(event.target)
                && !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setIsOpen(false);
                buttonRef.current?.focus();
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    useLayoutEffect(() => {
        if (!isOpen) return undefined;

        function updateMenuPosition() {
            const anchor = buttonRef.current?.getBoundingClientRect();
            const menu = menuRef.current;
            if (!anchor || !menu) return;

            const edgePadding = 8;
            const gap = 6;
            const menuRect = menu.getBoundingClientRect();
            const spaceAbove = anchor.top - gap - edgePadding;
            const spaceBelow = window.innerHeight - anchor.bottom - gap - edgePadding;
            const opensAbove = spaceBelow < menuRect.height && spaceAbove > spaceBelow;
            const requestedTop = opensAbove
                ? anchor.top - gap - menuRect.height
                : anchor.bottom + gap;
            const top = Math.max(
                edgePadding,
                Math.min(requestedTop, window.innerHeight - menuRect.height - edgePadding),
            );
            const left = Math.max(
                edgePadding,
                Math.min(anchor.left, window.innerWidth - menuRect.width - edgePadding),
            );

            setMenuPosition((current) => (
                current?.top === top && current?.left === left
                    ? current
                    : { top, left }
            ));
        }

        updateMenuPosition();
        window.addEventListener('resize', updateMenuPosition);
        window.addEventListener('scroll', updateMenuPosition, true);
        return () => {
            window.removeEventListener('resize', updateMenuPosition);
            window.removeEventListener('scroll', updateMenuPosition, true);
        };
    }, [isOpen, members.length]);

    // Sắp xếp: Chủ nhóm lên đầu, sau đó đến bản thân, sau đó là các thành viên khác
    const sortedMembers = [...members].sort((a, b) => {
        if (a.userId === ownerId) return -1;
        if (b.userId === ownerId) return 1;
        if (a.userId === currentUserId) return -1;
        if (b.userId === currentUserId) return 1;
        return 0;
    });

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm bg-transparent px-3 text-xs font-medium text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
                title="Xem danh sách thành viên trong nhóm"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-label={`Thành viên nhóm (${members.length})`}
            >
                <Users className="h-4 w-4 text-slate-500" />
                <span className="hidden sm:inline">Thành viên</span>
                <span className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {members.length}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && createPortal(
                <div
                    ref={menuRef}
                    className="fixed z-[1000] max-h-[calc(100dvh-16px)] w-72 max-w-[calc(100vw-16px)] overflow-y-auto rounded-sm border border-slate-200 bg-white py-2 shadow-[0_16px_40px_rgba(15,23,42,0.12)]"
                    style={{
                        top: menuPosition?.top ?? 8,
                        left: menuPosition?.left ?? 8,
                        visibility: menuPosition ? 'visible' : 'hidden',
                    }}
                >
                    {/* Header */}
                    <div className="mb-1 flex items-center justify-between border-b border-slate-100 px-4 pb-3">
                        <span className="text-sm font-semibold text-slate-800">
                            Thành viên nhóm ({members.length})
                        </span>
                    </div>

                    {/* Danh sách thành viên */}
                    <div className="flex flex-col">
                        {sortedMembers.length === 0 ? (
                            <div className="px-3 py-3 text-xs text-slate-400 text-center">
                                Chưa có thành viên nào
                            </div>
                        ) : (
                            sortedMembers.map((m) => {
                                const isMe = m.userId === currentUserId;
                                const name = formatDisplayName(m.userName, isMe ? "Bạn" : "Thành viên");
                                const initial = name.charAt(0).toUpperCase() || "T";
                                const slotCount = Array.isArray(m.timeSlots) ? m.timeSlots.length : 0;

                                return (
                                    <div
                                        key={m.userId}
                                        className={`flex items-center gap-3 px-4 py-3 ${
                                            isMe ? 'bg-brand-light/20' : ''
                                        }`}
                                    >
                                        {/* Avatar */}
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand/15 bg-brand-light text-sm font-semibold text-brand">
                                            {initial}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className="truncate text-sm font-medium text-slate-800" title={name}>
                                                    {name}
                                                </span>
                                                {isMe && (
                                                    <span className="text-[9px] font-bold text-brand bg-brand-light border border-brand/20 px-1 py-0.2 rounded-xs shrink-0">
                                                        Bạn
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                                                <Clock className="w-2.5 h-2.5" />
                                                <span>
                                                    {slotCount > 0 ? `${slotCount} khung giờ rảnh` : "Chưa đặt lịch"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>,
                document.body,
            )}
        </div>
    );
}
