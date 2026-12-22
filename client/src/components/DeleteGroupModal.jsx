// src/components/DeleteGroupModal.jsx
import React from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import ModalDialog from './ModalDialog';

export default function DeleteGroupModal({
    isOpen,
    onClose,
    group,
    onConfirm,
    deleting = false
}) {
    if (!group) return null;

    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={deleting}
            title="Xác nhận xóa nhóm"
            titleId="delete-group-title"
            descriptionId="delete-group-description"
            className="max-w-md"
        >
                {/* Body */}
                <div id="delete-group-description" className="text-sm leading-6 text-slate-600">
                    Bạn có chắc chắn muốn xóa nhóm <strong className="text-slate-900">"{group.name}"</strong> (Mã: {group.groupId}) không?
                    <div className="mt-4 flex items-start gap-3 border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                        <span>Hành động này sẽ xóa hoàn toàn dữ liệu nhóm và tất cả lịch rảnh của các thành viên. Thao tác này không thể hoàn tác!</span>
                    </div>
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
                        <span>{deleting ? "Đang xóa..." : "Xóa nhóm ngay"}</span>
                    </button>
                </div>
        </ModalDialog>
    );
}
