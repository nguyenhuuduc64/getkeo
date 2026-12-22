import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, LogOut, Settings2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { removeGroupBackground, updateGroupBackground } from '../api/client';

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const maxBackgroundSize = 5 * 1024 * 1024;

export default function GroupBackgroundSettings({
    groupId,
    backgroundImage,
    isOwner,
    onUpdated,
    onLeave,
    onDelete,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const settingsRef = useRef(null);
    const buttonRef = useRef(null);
    const menuRef = useRef(null);
    const fileInputRef = useRef(null);
    const [menuPosition, setMenuPosition] = useState(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        function handlePointerDown(event) {
            if (
                !settingsRef.current?.contains(event.target)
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
            const menuHeight = menuRect.height;
            const menuWidth = menuRect.width;
            const spaceAbove = anchor.top - gap - edgePadding;
            const spaceBelow = window.innerHeight - anchor.bottom - gap - edgePadding;
            const opensAbove = spaceBelow < menuHeight && spaceAbove > spaceBelow;
            const requestedTop = opensAbove
                ? anchor.top - gap - menuHeight
                : anchor.bottom + gap;
            const top = Math.max(
                edgePadding,
                Math.min(requestedTop, window.innerHeight - menuHeight - edgePadding),
            );
            const left = Math.max(
                edgePadding,
                Math.min(anchor.right - menuWidth, window.innerWidth - menuWidth - edgePadding),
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
    }, [isOpen, backgroundImage, isOwner]);

    async function handleImageSelected(event) {
        const image = event.target.files?.[0];
        event.target.value = '';
        if (!image) return;

        if (!allowedImageTypes.has(image.type)) {
            toast.error('Chọn ảnh JPG, PNG, WebP hoặc AVIF.');
            return;
        }
        if (image.size > maxBackgroundSize) {
            toast.error('Ảnh nền không được vượt quá 5 MB.');
            return;
        }

        setIsUpdating(true);
        try {
            const result = await updateGroupBackground(groupId, image);
            onUpdated(result.group);
            setIsOpen(false);
            toast.success('Đã cập nhật ảnh nền nhóm.');
        } catch (error) {
            toast.error(error.message || 'Không thể cập nhật ảnh nền nhóm.');
        } finally {
            setIsUpdating(false);
        }
    }

    async function handleRemoveBackground() {
        setIsUpdating(true);
        try {
            const result = await removeGroupBackground(groupId);
            onUpdated(result.group);
            setIsOpen(false);
            toast.success('Đã gỡ ảnh nền nhóm.');
        } catch (error) {
            toast.error(error.message || 'Không thể gỡ ảnh nền nhóm.');
        } finally {
            setIsUpdating(false);
        }
    }

    return (
        <div className="relative shrink-0" ref={settingsRef}>
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                disabled={isUpdating}
                aria-label={`Cài đặt nhóm ${groupId}`}
                aria-expanded={isOpen}
                aria-haspopup="true"
                title="Cài đặt nhóm"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Settings2 className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>

            {isOpen && (
                createPortal(
                    <div
                        ref={menuRef}
                        className="fixed z-[1000] max-h-[calc(100dvh-16px)] w-56 max-w-[calc(100vw-16px)] overflow-y-auto rounded-sm border border-slate-200 bg-white p-1 text-sm text-slate-700 shadow-[0_12px_32px_rgba(15,23,42,0.16)]"
                        style={{
                            top: menuPosition?.top ?? 8,
                            left: menuPosition?.left ?? 8,
                            visibility: menuPosition ? 'visible' : 'hidden',
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                fileInputRef.current?.click();
                            }}
                            disabled={isUpdating}
                            className="flex min-h-10 w-full items-center gap-2.5 rounded-sm px-2.5 text-left transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <ImagePlus className="h-4 w-4 text-slate-500" aria-hidden="true" />
                            <span>{backgroundImage ? 'Thay ảnh nền' : 'Đặt ảnh nền'}</span>
                        </button>
                        {backgroundImage && (
                            <button
                                type="button"
                                onClick={handleRemoveBackground}
                                disabled={isUpdating}
                                className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-sm border-t border-slate-100 px-2.5 pt-1 text-left text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                <span>Gỡ ảnh nền</span>
                            </button>
                        )}
                        <div className="my-1 border-t border-slate-100" />
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(false);
                                onLeave();
                            }}
                            className="flex min-h-10 w-full items-center gap-2.5 rounded-sm px-2.5 text-left text-slate-700 transition-colors hover:bg-slate-50"
                        >
                            <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                            <span>Rời nhóm</span>
                        </button>
                        {isOwner && (
                            <button
                                type="button"
                                onClick={() => {
                                    setIsOpen(false);
                                    onDelete();
                                }}
                                className="flex min-h-10 w-full items-center gap-2.5 rounded-sm px-2.5 text-left text-rose-700 transition-colors hover:bg-rose-50"
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                <span>Xóa nhóm</span>
                            </button>
                        )}
                    </div>,
                    document.body,
                )
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                aria-label={`Chọn ảnh nền cho nhóm ${groupId}`}
                onChange={handleImageSelected}
            />
        </div>
    );
}
