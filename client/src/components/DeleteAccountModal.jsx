// src/components/DeleteAccountModal.jsx
import React from 'react';
import { Trash2 } from 'lucide-react';
import ModalDialog from './ModalDialog';

export default function DeleteAccountModal({
    isOpen,
    onClose,
    onConfirm,
    deleting = false,
    userEmail = ""
}) {
    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={deleting}
            title="Xác nhận xóa tài khoản"
            titleId="delete-account-title"
            descriptionId="delete-account-description"
            className="max-w-md"
        >
                {/* Body */}
                <div id="delete-account-description" className="flex flex-col gap-4 text-sm leading-6 text-slate-600">
                    <div className="flex flex-col gap-2 border border-rose-200 bg-rose-50 p-4">
                        <span className="font-semibold text-rose-800">
                            Cảnh báo: Hành động này không thể hoàn tác!
                        </span>
                        <p className="text-rose-700">
                            Tài khoản của bạn {userEmail ? <strong>({userEmail})</strong> : ''} sẽ bị xóa vĩnh viễn khỏi hệ thống. Bạn sẽ mất toàn bộ quyền truy cập vào các nhóm và dữ liệu liên quan.
                        </p>
                    </div>
                    <p>
                        Nếu bạn chắc chắn muốn xóa tài khoản này, vui lòng bấm nút <strong>"Xác nhận xóa vĩnh viễn"</strong> bên dưới.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        className="inline-flex min-h-11 items-center justify-center rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={deleting}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-rose-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>{deleting ? "Đang xóa..." : "Xác nhận xóa vĩnh viễn"}</span>
                    </button>
                </div>
        </ModalDialog>
    );
}
