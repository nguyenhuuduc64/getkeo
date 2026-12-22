import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import ModalDialog from './ModalDialog';

export default function CreateGroupModal({
    isOpen,
    onClose,
    onCreateGroup,
    loading = false,
}) {
    const [name, setName] = useState('');
    const nameInputRef = useRef(null);

    function handleSubmit(event) {
        event.preventDefault();
        const groupName = name.trim();
        if (!groupName || loading) return;
        onCreateGroup(groupName);
    }

    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={loading}
            title="Tạo nhóm hẹn mới"
            titleId="create-group-title"
            descriptionId="create-group-description"
            initialFocusRef={nameInputRef}
            className="max-w-md"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <label htmlFor="create-group-name" className="text-sm font-medium text-slate-700">
                        Tên nhóm
                    </label>
                    <input
                        ref={nameInputRef}
                        id="create-group-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Ví dụ: Hội bạn thân"
                        aria-describedby="create-group-description"
                        className="min-h-11 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                        required
                        maxLength={80}
                        disabled={loading}
                    />
                    <p id="create-group-description" className="text-xs leading-5 text-slate-500">
                        Nhóm sẽ được cấp mã để bạn chia sẻ với bạn bè.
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
                        disabled={loading || !name.trim()}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>{loading ? 'Đang tạo nhóm...' : 'Tạo nhóm'}</span>
                    </button>
                </footer>
            </form>
        </ModalDialog>
    );
}
