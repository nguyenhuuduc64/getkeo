import React, { useRef, useState } from 'react';
import { LogIn } from 'lucide-react';
import ModalDialog from './ModalDialog';

export default function JoinGroupModal({
    isOpen,
    onClose,
    onJoinGroup,
    loading = false,
}) {
    const [groupId, setGroupId] = useState('');
    const groupIdInputRef = useRef(null);

    function handleSubmit(event) {
        event.preventDefault();
        const code = groupId.trim();
        if (!code || loading) return;
        onJoinGroup(code);
    }

    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={loading}
            title="Tham gia nhóm"
            titleId="join-group-title"
            descriptionId="join-group-description"
            initialFocusRef={groupIdInputRef}
            className="max-w-md"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <label htmlFor="join-group-code" className="text-sm font-medium text-slate-700">
                        Mã nhóm
                    </label>
                    <input
                        ref={groupIdInputRef}
                        id="join-group-code"
                        type="text"
                        placeholder="Ví dụ: 483921"
                        value={groupId}
                        onChange={(event) => setGroupId(event.target.value)}
                        autoComplete="off"
                        autoCapitalize="characters"
                        aria-describedby="join-group-description"
                        required
                        maxLength={10}
                        disabled={loading}
                        className="min-h-12 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-center font-mono text-lg font-semibold tracking-[0.2em] text-slate-900 placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                    <p id="join-group-description" className="text-xs leading-5 text-slate-500">
                        Mã gồm 6 ký tự, do chủ nhóm hoặc thành viên gửi cho bạn.
                    </p>
                </div>

                <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="inline-flex min-h-11 items-center justify-center rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        type="submit"
                        disabled={loading || !groupId.trim()}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        <span>{loading ? 'Đang tham gia...' : 'Tham gia nhóm'}</span>
                    </button>
                </footer>
            </form>
        </ModalDialog>
    );
}
