// src/components/LeaveGroupModal.jsx
import React from 'react';
import { AlertCircle, LogOut } from 'lucide-react';
import ModalDialog from './ModalDialog';

export default function LeaveGroupModal({
    isOpen,
    onClose,
    onConfirm,
    leaving = false,
    groupName = "",
    isOwner = false,
    otherMembersCount = 0
}) {
    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={leaving}
            title="Xác nhận rời nhóm"
            titleId="leave-group-title"
            descriptionId="leave-group-description"
            className="max-w-md"
        >
                {/* Body */}
                <div id="leave-group-description" className="flex flex-col gap-4 text-sm leading-6 text-slate-600">
                    <p>
                        Bạn có chắc chắn muốn rời khỏi nhóm <strong className="text-slate-900">"{groupName || "này"}"</strong>?
                    </p>

                    {isOwner ? (
                        otherMembersCount > 0 ? (
                            <div className="flex flex-col gap-2 border border-amber-200 bg-amber-50 p-4 text-amber-900">
                                <div className="flex items-center gap-2 font-semibold text-amber-800">
                                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                                    <span>Chuyển quyền chủ nhóm tự động</span>
                                </div>
                                <p className="text-sm leading-6 text-amber-800/90">
                                    Bạn hiện là <strong>Chủ nhóm</strong>. Khi bạn rời đi, hệ thống sẽ <strong>chọn ngẫu nhiên một thành viên khác</strong> trong nhóm làm Chủ nhóm mới để tiếp tục quản lý nhóm.
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2 border border-rose-200 bg-rose-50 p-4 text-rose-900">
                                <div className="flex items-center gap-2 font-semibold text-rose-800">
                                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                                    <span>Nhóm sẽ bị xóa hoàn toàn</span>
                                </div>
                                <p className="text-sm leading-6 text-rose-800/90">
                                    Bạn là thành viên duy nhất còn lại trong nhóm. Khi bạn rời đi, nhóm sẽ tự động được xóa vĩnh viễn khỏi hệ thống.
                                </p>
                            </div>
                        )
                    ) : (
                        <p className="text-slate-500">
                            Sau khi rời nhóm, lịch rảnh của bạn sẽ được xóa và bạn sẽ không còn nhận được tin nhắn hay xem được biểu đồ hẹn lịch của nhóm nữa.
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={leaving}
                        className="inline-flex min-h-11 items-center justify-center rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={leaving}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-amber-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>{leaving ? "Đang xử lý..." : "Xác nhận rời nhóm"}</span>
                    </button>
                </div>
        </ModalDialog>
    );
}
