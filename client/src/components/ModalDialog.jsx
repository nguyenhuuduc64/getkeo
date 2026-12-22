import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

export default function ModalDialog({
    isOpen,
    onClose,
    closeDisabled = false,
    title,
    titleId,
    descriptionId,
    initialFocusRef,
    className = '',
    children,
}) {
    const dialogRef = useRef(null);
    const onCloseRef = useRef(onClose);
    const closeDisabledRef = useRef(closeDisabled);

    useEffect(() => {
        onCloseRef.current = onClose;
        closeDisabledRef.current = closeDisabled;
    }, [onClose, closeDisabled]);

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousFocus = document.activeElement;
        const dialog = dialogRef.current;
        if (!dialog) return undefined;

        const focusableElements = () => Array.from(
            dialog.querySelectorAll(focusableSelector)
        ).filter((element) => element.getClientRects().length > 0);

        const initialFocus = initialFocusRef?.current || focusableElements()[0] || dialog;
        initialFocus.focus();

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                if (!closeDisabledRef.current) onCloseRef.current();
                return;
            }

            if (
                event.key === 'Enter'
                && (event.ctrlKey || event.metaKey)
                && !event.isComposing
                && event.keyCode !== 229
            ) {
                const target = event.target;
                if (!(target instanceof HTMLElement) || target instanceof HTMLTextAreaElement) return;

                const form = target.closest('form');
                if (form) {
                    event.preventDefault();
                    if (form.checkValidity()) form.requestSubmit();
                    return;
                }
            }

            if (event.key !== 'Tab') return;

            const elements = focusableElements();
            if (elements.length === 0) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            const first = elements[0];
            const last = elements[elements.length - 1];
            if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                previousFocus.focus();
            }
        };
    }, [isOpen, initialFocusRef]);

    return createPortal(
        <div
            aria-hidden={!isOpen}
            className={`${isOpen ? 'modal-backdrop-enter' : 'modal-backdrop-exit'} fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-4`}
            onClick={(event) => {
                if (isOpen && event.target === event.currentTarget && !closeDisabledRef.current) {
                    onCloseRef.current();
                }
            }}
        >
            <section
                ref={dialogRef}
                role="dialog"
                aria-modal={isOpen ? 'true' : undefined}
                aria-hidden={!isOpen}
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                inert={!isOpen}
                tabIndex={-1}
                className={`${isOpen ? 'modal-content-enter' : 'modal-content-exit'} relative flex max-h-[min(90dvh,800px)] w-full flex-col overflow-y-auto rounded-md border border-slate-200 bg-white p-5 shadow-[0_20px_56px_rgba(15,23,42,0.14)] outline-none sm:p-6 ${className}`}
            >
                <header className="-mx-5 -mt-5 mb-5 flex min-h-14 items-center border-b border-slate-100 px-5 pb-4 pt-5 sm:-mx-6 sm:-mt-6 sm:px-6 sm:pt-6">
                    <h2 id={titleId} className="pr-12 text-lg font-semibold tracking-tight text-slate-900">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={() => {
                            if (!closeDisabledRef.current) onCloseRef.current();
                        }}
                        disabled={closeDisabled || !isOpen}
                        aria-label="Đóng"
                        className="absolute right-0 top-0 inline-flex h-10 w-10 items-center justify-center rounded-sm text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </header>
                {children}
            </section>
        </div>,
        document.body
    );
}
