// src/components/AvailabilityModal.jsx
import React, { useRef, useState } from 'react';
import { Clock, Plus, Trash2, Check } from 'lucide-react';
import { formatDateTimeVN } from '../utils/dateUtils';
import ModalDialog from './ModalDialog';

function getLocalDateTime(hoursFromNow) {
    const date = new Date();
    date.setMinutes(0, 0, 0);
    date.setHours(date.getHours() + hoursFromNow);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

export default function AvailabilityModal({
    isOpen,
    onClose,
    mySlots = [],
    onAddSlot,
    onRemoveSlot,
    onSaveAllSlots,
    saving = false,
}) {
    const [newSlotStart, setNewSlotStart] = useState(() => getLocalDateTime(1));
    const [newSlotEnd, setNewSlotEnd] = useState(() => getLocalDateTime(3));
    const [formError, setFormError] = useState("");
    const startInputRef = useRef(null);

    function handleAdd(e) {
        e.preventDefault();
        setFormError("");
        if (saving) return;

        if (!newSlotStart || !newSlotEnd) {
            setFormError("Vui lòng chọn thời gian bắt đầu và kết thúc.");
            return;
        }

        const start = new Date(newSlotStart).getTime();
        const end = new Date(newSlotEnd).getTime();

        if (isNaN(start) || isNaN(end) || start >= end) {
            setFormError("Thời gian kết thúc phải diễn ra sau thời gian bắt đầu!");
            return;
        }

        const exists = mySlots.some(s => {
            const sStart = new Date(s.startTime).getTime();
            const sEnd = new Date(s.endTime).getTime();
            return sStart === start && sEnd === end;
        });
        if (exists) {
            setFormError("Khung giờ này đã có trong danh sách của bạn.");
            return;
        }

        onAddSlot({ startTime: newSlotStart, endTime: newSlotEnd });
    }

    return (
        <ModalDialog
            isOpen={isOpen}
            onClose={onClose}
            closeDisabled={saving}
            title="Đặt khung giờ rảnh"
            titleId="availability-title"
            initialFocusRef={startInputRef}
            className="max-w-2xl"
        >
            <div aria-busy={saving} className="flex flex-col gap-5">
                {/* Modal Body */}
                <div className="flex flex-col gap-4 text-sm">
                    {/* Form thêm khung giờ */}
                    <form onSubmit={handleAdd} className="flex flex-col gap-4 border border-slate-200 bg-slate-50 p-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="availability-start" className="text-sm font-medium text-slate-700">Giờ bắt đầu</label>
                                <input
                                    ref={startInputRef}
                                    id="availability-start"
                                    type="datetime-local"
                                    value={newSlotStart}
                                    onChange={(e) => setNewSlotStart(e.target.value)}
                                    aria-invalid={Boolean(formError)}
                                    aria-describedby={formError ? 'availability-error' : undefined}
                                    disabled={saving}
                                    className="min-h-11 w-full rounded-sm border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-slate-100"
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="availability-end" className="text-sm font-medium text-slate-700">Giờ kết thúc</label>
                                <input
                                    id="availability-end"
                                    type="datetime-local"
                                    value={newSlotEnd}
                                    onChange={(e) => setNewSlotEnd(e.target.value)}
                                    aria-invalid={Boolean(formError)}
                                    aria-describedby={formError ? 'availability-error' : undefined}
                                    disabled={saving}
                                    className="min-h-11 w-full rounded-sm border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-slate-100"
                                    required
                                />
                            </div>
                        </div>

                        {formError && (
                            <div id="availability-error" role="alert" className="text-sm font-medium text-rose-700">
                                {formError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex min-h-11 self-start items-center gap-2 rounded-sm border border-brand/20 bg-brand-light px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Thêm khung giờ này</span>
                        </button>
                    </form>

                    {/* Danh sách các khung giờ đã chọn */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold text-slate-800">
                                Khung giờ đã chọn ({mySlots.length}):
                            </span>
                        </div>

                        {mySlots.length === 0 ? (
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                <Clock className="h-5 w-5 shrink-0 text-brand" />
                                <span>Bạn chưa thêm khung giờ rảnh nào. Hãy chọn giờ ở trên và bấm "Thêm khung giờ này".</span>
                            </div>
                        ) : (
                            <div className="flex max-h-52 flex-col gap-2 overflow-y-auto pr-1">
                                {mySlots.map((slot, idx) => {
                                    const s = formatDateTimeVN(slot.startTime);
                                    const e = formatDateTimeVN(slot.endTime);
                                    const label = s.dateStr === e.dateStr 
                                        ? `${s.dateStr}: ${s.timeStr} - ${e.timeStr}`
                                        : `${s.dateStr} ${s.timeStr} - ${e.dateStr} ${e.timeStr}`;

                                    return (
                                        <div 
                                            key={idx} 
                                            className="flex items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3 text-sm"
                                        >
                                            <div className="flex min-w-0 items-center gap-3 font-medium text-slate-700">
                                                <Clock className="h-4 w-4 shrink-0 text-brand" />
                                                <span>{label}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveSlot(idx)}
                                                disabled={saving}
                                                aria-label="Xóa khung giờ này"
                                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                                                title="Xóa khung giờ này"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Modal Actions */}
                <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="inline-flex min-h-11 items-center justify-center rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        onClick={onSaveAllSlots}
                        disabled={saving}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{saving ? "Đang lưu..." : `Lưu tất cả (${mySlots.length} khung giờ)`}</span>
                    </button>
                </footer>
            </div>
        </ModalDialog>
    );
}
