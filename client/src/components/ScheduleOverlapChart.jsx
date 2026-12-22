// src/components/ScheduleOverlapChart.jsx
import React, { useState, useRef } from 'react';
import {
    Calendar,
    CalendarPlus,
    CheckCircle2,
    Clock,
    Copy,
    Check,
    MessageSquare,
    Users,
    Maximize2,
    Minimize2
} from 'lucide-react';
import {
    parseSlotHour,
    formatDateLabelVN,
    computeClientOverlap,
    copyToClipboard,
    formatDisplayName
} from '../utils/dateUtils';
import toast from 'react-hot-toast';

export default function ScheduleOverlapChart({
    members = [],
    serverOverlap = null,
    currentUserId,
    ownerId,
    onCalculateOverlap,
    calculatingOverlap,
    onFillChatInput,
    onOpenAvailabilityModal,
    mobileViewMode = 'split',
    onToggleMobileExpand = null
}) {
    // 1. Tính toán danh sách khung giờ trùng
    const clientOverlap = computeClientOverlap(members);
    const effectiveOverlap = (serverOverlap !== null) ? serverOverlap : clientOverlap;

    // 2. Thu thập tất cả các ngày xuất hiện trong lịch
    const dateSet = new Set();
    members.forEach(m => {
        const slots = Array.isArray(m.timeSlots) ? m.timeSlots : [];
        slots.forEach(s => {
            const p = parseSlotHour(s.startTime);
            if (p) dateSet.add(p.dateStr);
        });
    });

    effectiveOverlap.forEach(ov => {
        const p = parseSlotHour(ov.startTime);
        if (p) dateSet.add(p.dateStr);
    });

    const dates = Array.from(dateSet).sort();

    const [selectedDate, setSelectedDate] = useState(null);
    const [copiedIndex, setCopiedIndex] = useState(null);

    // Drag-to-scroll (kéo thả biểu đồ)
    const scrollRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeftState, setScrollLeftState] = useState(0);

    const activeDate = (selectedDate && dates.includes(selectedDate)) ? selectedDate : (dates[0] || null);

    const membersWithSlots = members.filter(m => Array.isArray(m.timeSlots) && m.timeSlots.length > 0);

    // Xử lý kéo thả (Pan / Drag to scroll)
    const handleMouseDown = (e) => {
        if (e.button !== 0 || e.target.closest('button')) return;
        setIsDragging(true);
        setStartX(e.pageX - (scrollRef.current?.offsetLeft || 0));
        setScrollLeftState(scrollRef.current?.scrollLeft || 0);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseMove = (e) => {
        if (!isDragging || !scrollRef.current) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX) * 1.5;
        scrollRef.current.scrollLeft = scrollLeftState - walk;
    };

    // Empty state khi chưa có ai đăng ký lịch
    if (membersWithSlots.length === 0) {
        return (
            <div className="flex h-full flex-col justify-between rounded-sm border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">
                        Lịch rảnh của nhóm
                    </h2>
                </div>

                <div className="my-auto flex flex-col items-center justify-center gap-3 py-10 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand">
                        <Calendar className="h-6 w-6" />
                    </div>
                    <p className="text-base font-semibold text-slate-800">
                        Chưa có thành viên nào đăng ký khung giờ rảnh
                    </p>
                    <p className="mb-1 max-w-sm text-sm leading-6 text-slate-500">
                        Bấm nút bên dưới để chọn các khung giờ bạn có thể rảnh trong tuần này.
                    </p>
                    {onOpenAvailabilityModal && (
                        <button
                            type="button"
                            onClick={onOpenAvailabilityModal}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
                        >
                            <CalendarPlus className="h-4 w-4" />
                            <span>Đặt khung giờ rảnh của bạn</span>
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // Các thành viên có khung giờ trong ngày đang chọn
    const dateMembers = members
        .map(m => {
            const raw = Array.isArray(m.timeSlots) ? m.timeSlots : [];
            const parsedSlots = raw
                .map(s => {
                    const startP = parseSlotHour(s.startTime);
                    const endP = parseSlotHour(s.endTime);
                    if (!startP || !endP || endP.timestamp <= startP.timestamp) return null;
                    if (startP.dateStr !== activeDate && endP.dateStr !== activeDate) return null;
                    return {
                        ...s,
                        startP,
                        endP,
                        startH: startP.dateStr === activeDate ? startP.hourFloat : 0,
                        endH: endP.dateStr === activeDate ? endP.hourFloat : 24,
                    };
                })
                .filter(Boolean);

            return {
                ...m,
                slotsOnDate: parsedSlots,
            };
        })
        .filter(m => m.slotsOnDate.length > 0);

    // Đảm bảo người dùng hiện tại luôn hiển thị và ĐƯỢC XẾP LÊN ĐẦU TIÊN
    const displayMembers = [...dateMembers];
    if (currentUserId && !displayMembers.some(m => m.userId === currentUserId)) {
        const meObj = members.find(m => m.userId === currentUserId);
        displayMembers.push({
            userId: currentUserId,
            userName: meObj?.userName || "Bạn",
            slotsOnDate: [],
        });
    }

    // Luôn ưu tiên đưa bản thân (currentUserId) lên hàng đầu tiên
    displayMembers.sort((a, b) => {
        if (a.userId === currentUserId) return -1;
        if (b.userId === currentUserId) return 1;
        return (a.userName || '').localeCompare(b.userName || '');
    });

    // Khung giờ trùng trên ngày đang chọn
    const dateOverlaps = effectiveOverlap
        .map(ov => {
            const startP = parseSlotHour(ov.startTime);
            const endP = parseSlotHour(ov.endTime);
            if (!startP || !endP || endP.timestamp <= startP.timestamp) return null;
            if (startP.dateStr !== activeDate && endP.dateStr !== activeDate) return null;
            return {
                ...ov,
                startP,
                endP,
                startH: startP.dateStr === activeDate ? startP.hourFloat : 0,
                endH: endP.dateStr === activeDate ? endP.hourFloat : 24,
            };
        })
        .filter(Boolean);

    // Tính khoảng trục giờ
    const allHourValues = [
        ...displayMembers.flatMap(m => m.slotsOnDate.flatMap(s => [s.startH, s.endH])),
        ...dateOverlaps.flatMap(o => [o.startH, o.endH]),
    ];

    const minH = allHourValues.length > 0 ? Math.min(...allHourValues) : 8;
    const maxH = allHourValues.length > 0 ? Math.max(...allHourValues) : 18;

    const axisStart = Math.max(0, Math.floor(minH) - 1);
    let axisEnd = Math.min(24, Math.ceil(maxH) + 1);
    if (axisEnd - axisStart < 6) {
        axisEnd = Math.min(24, axisStart + 6);
    }
    const totalHours = Math.max(1, axisEnd - axisStart);

    // Bước nhảy ruler: 2 tiếng để trục thông thoáng
    const step = totalHours > 14 ? 3 : (totalHours >= 6 ? 2 : 1);
    const hourMarks = [];
    for (let h = axisStart; h <= axisEnd; h += step) {
        hourMarks.push(h);
    }
    if (axisEnd - hourMarks[hourMarks.length - 1] >= step) {
        hourMarks.push(axisEnd);
    }

    async function handleCopySlotText(slot, index) {
        const text = `Lịch hẹn nhóm (${formatDateLabelVN(activeDate)}): từ ${slot.startP.timeStr} đến ${slot.endP.timeStr} (Cả nhóm cùng rảnh)`;
        await copyToClipboard(text);
        setCopiedIndex(index);
        toast.success(`Đã sao chép khung giờ: ${slot.startP.timeStr} - ${slot.endP.timeStr}`, { duration: 2000 });
        setTimeout(() => setCopiedIndex(null), 2000);
    }

    return (
        <div className="flex h-full flex-col gap-3 overflow-hidden rounded-sm border border-slate-200 bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.04)] sm:gap-4 sm:p-5">
            {/* Header biểu đồ & Nút hành động */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                        Lịch rảnh của nhóm
                    </h2>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                    {/* Legend ẩn trên mobile nhỏ để gọn gàng */}
                    <div className="hidden items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 sm:flex">
                        <div className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-sky-700"></span>
                            <span className="font-medium text-slate-700">Cả nhóm rảnh</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-brand"></span>
                            <span className="font-medium text-slate-700">Lịch thành viên</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCalculateOverlap}
                        disabled={calculatingOverlap}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand/20 bg-brand-light px-2.5 text-[11px] font-semibold text-brand transition-colors hover:bg-[#dcece7] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:px-3 sm:text-xs"
                        title="Tính toán lại khung giờ trùng trên máy chủ"
                    >
                        <Clock className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{calculatingOverlap ? "Đang tìm..." : "Tìm giờ chung"}</span>
                        <span className="sm:hidden">{calculatingOverlap ? "Đang tìm..." : "Tìm giờ"}</span>
                    </button>

                    {onToggleMobileExpand && (
                        <button
                            type="button"
                            onClick={onToggleMobileExpand}
                            aria-label={mobileViewMode === 'chart' ? 'Thu nhỏ biểu đồ' : 'Phóng to biểu đồ'}
                            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand lg:hidden"
                            title={mobileViewMode === 'chart' ? "Thu nhỏ về dạng chia đôi" : "Phóng to biểu đồ"}
                        >
                            {mobileViewMode === 'chart' ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs chọn ngày */}
            {dates.length > 1 && (
                <div className="flex shrink-0 items-center gap-2 overflow-x-auto pb-1">
                    {dates.map((dateStr) => {
                        const hasOverlapOnDate = effectiveOverlap.some(ov => {
                            const p = parseSlotHour(ov.startTime);
                            return p && p.dateStr === dateStr;
                        });
                        const isActive = dateStr === activeDate;

                        return (
                            <button
                                key={dateStr}
                                type="button"
                                onClick={() => setSelectedDate(dateStr)}
                                className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${isActive
                                    ? 'border-brand/25 bg-brand-light text-brand'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                <Calendar className="w-3 h-3" />
                                <span>{formatDateLabelVN(dateStr)}</span>
                                <span className={`text-[9px] px-1.5 py-0.2 rounded-sm font-bold ${hasOverlapOnDate
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-slate-100 text-slate-500'
                                    }`}>
                                    {hasOverlapOnDate ? "Có giờ rảnh" : "So khớp"}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Bảng biểu đồ Timeline (Hỗ trợ kéo thả chuột Drag-to-scroll & Touch pan trên mobile) */}
            <div
                ref={scrollRef}
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
                className={`timeline-scroll min-h-0 flex-1 touch-pan-x select-none overflow-auto rounded-sm border border-slate-200 bg-white ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
            >
                <div className="min-w-[480px] sm:min-w-[650px] flex flex-col">
                    {/* Thước đo giờ (Ruler Header) */}
                    <div className="sticky top-0 z-20 flex h-10 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <div className="flex w-28 min-w-[110px] items-center justify-between border-r border-slate-200 bg-slate-50 px-2 text-[10px] uppercase tracking-wider text-slate-500 sm:w-48 sm:min-w-[190px] sm:px-3">
                            <span>Thành viên</span>
                            <Users className="w-3 h-3 text-slate-400" />
                        </div>
                        <div className="flex-1 relative h-full">
                            {hourMarks.map((h) => {
                                const leftPercent = ((h - axisStart) / totalHours) * 100;
                                return (
                                    <div
                                        key={h}
                                        className="absolute top-0 bottom-0 -translate-x-1/2 flex items-center text-[10px] font-semibold text-slate-500"
                                        style={{ left: `${leftPercent}%` }}
                                    >
                                        <span>{String(h).padStart(2, '0')}:00</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Hàng 1: Khung giờ cả nhóm cùng rảnh (GIAO NHAU) */}
                    <div className="relative flex min-h-[38px] items-stretch border-b-2 border-sky-200 bg-sky-50/60 sm:min-h-[46px]">
                        <div className="z-10 flex w-28 min-w-[110px] items-center gap-1 border-r border-slate-200 bg-inherit px-2 py-1.5 text-[11px] font-bold text-sky-900 sm:w-48 sm:min-w-[190px] sm:gap-1.5 sm:px-3 sm:text-xs">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-700 sm:h-4 sm:w-4" />
                            <span className="truncate">Cả nhóm rảnh</span>
                        </div>
                        <div className="flex-1 relative min-h-[46px]">
                            {/* Grid lines */}
                            {hourMarks.map((h) => (
                                <div
                                    key={h}
                                    className="absolute top-0 bottom-0 w-px bg-slate-100 pointer-events-none"
                                    style={{ left: `${((h - axisStart) / totalHours) * 100}%` }}
                                />
                            ))}

                            {/* Dải giao nhau dọc */}
                            {dateOverlaps.map((ov, oIdx) => {
                                const left = Math.max(0, Math.min(100, ((ov.startH - axisStart) / totalHours) * 100));
                                const right = Math.max(0, Math.min(100, ((ov.endH - axisStart) / totalHours) * 100));
                                const width = Math.max(0.5, right - left);
                                return (
                                    <div
                                        key={oIdx}
                                        className="pointer-events-none absolute bottom-0 top-0 z-[1] border-x border-dashed border-sky-500/40 bg-sky-500/10"
                                        style={{ left: `${left}%`, width: `${width}%` }}
                                    />
                                );
                            })}

                            {/* Overlap Bars */}
                            {dateOverlaps.length > 0 ? (
                                dateOverlaps.map((ov, oIdx) => {
                                    const left = Math.max(0, Math.min(100, ((ov.startH - axisStart) / totalHours) * 100));
                                    const right = Math.max(0, Math.min(100, ((ov.endH - axisStart) / totalHours) * 100));
                                    const width = Math.max(1, right - left);
                                    return (
                                        <button
                                            type="button"
                                            key={oIdx}
                                            onClick={() => handleCopySlotText(ov, oIdx)}
                                            aria-label={`Sao chép giờ chung ${ov.startP.timeStr} đến ${ov.endP.timeStr}`}
                                            className="absolute top-2 bottom-2 z-[5] flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-lg border border-sky-800 bg-sky-700 px-2 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-sky-800 active:scale-95"
                                            style={{ left: `${left}%`, width: `${width}%` }}
                                            title={`Khung giờ rảnh chung: ${ov.startP.timeStr} - ${ov.endP.timeStr} (Nhấn để sao chép)`}
                                        >
                                            <CheckCircle2 className="w-3 h-3 mr-1 shrink-0" />
                                            <span>{ov.startP.timeStr} - {ov.endP.timeStr}</span>
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="absolute inset-0 flex items-center pl-4 text-xs text-slate-400 italic">
                                    {membersWithSlots.length < 2
                                        ? "Cần ít nhất 2 thành viên đăng ký lịch rảnh"
                                        : "Không có khung giờ nào cả nhóm cùng rảnh ngày này"}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Hàng 2..N: Từng thành viên và khung giờ rảnh */}
                    {displayMembers.map((m) => {
                        const isMe = m.userId === currentUserId;
                        const displayName = formatDisplayName(m.userName, isMe ? "Bạn" : "Thành viên");
                        const initial = displayName.charAt(0).toUpperCase() || "T";
                        const isOwner = m.userId === ownerId;

                        return (
                            <div
                                key={m.userId}
                                className={`flex border-b border-slate-100 min-h-[46px] items-stretch relative ${isMe ? 'bg-brand-light/30' : 'hover:bg-slate-50/50'
                                    }`}
                            >
                                <div className="w-28 sm:w-48 min-w-[110px] sm:min-w-[190px] px-2 sm:px-3 py-1.5 border-r border-slate-200 flex items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-800 z-10 bg-inherit overflow-hidden">
                                    <div className="w-6 h-6 rounded-sm bg-brand-light text-brand border border-brand/30 flex items-center justify-center text-[10px] font-bold shrink-0">
                                        {initial}
                                    </div>
                                    <span className="truncate" title={displayName}>{displayName}</span>

                                    {isMe && (
                                        <span className="inline-flex items-center gap-1 shrink-0 ml-auto">
                                            <span className="text-[10px] font-bold text-brand bg-brand-light px-1.5 py-0.5 rounded-sm">
                                                (Bạn)
                                            </span>
                                            {onOpenAvailabilityModal && (
                                                <button
                                                    type="button"
                                                    onClick={onOpenAvailabilityModal}
                                                    aria-label="Đặt hoặc sửa khung giờ rảnh"
                                                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-brand transition-colors hover:border-brand hover:bg-brand-light"
                                                    title="Đặt / sửa khung giờ rảnh của bạn"
                                                >
                                                    <CalendarPlus className="w-3 h-3" />
                                                </button>
                                            )}
                                        </span>
                                    )}

                                    {isOwner && !isMe && (
                                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-sm shrink-0 ml-auto">
                                            Chủ
                                        </span>
                                    )}
                                </div>

                                <div className="flex-1 relative min-h-[46px]">
                                    {/* Grid lines */}
                                    {hourMarks.map((h) => (
                                        <div
                                            key={h}
                                            className="absolute top-0 bottom-0 w-px bg-slate-100 pointer-events-none"
                                            style={{ left: `${((h - axisStart) / totalHours) * 100}%` }}
                                        />
                                    ))}

                                    {/* Dải giao nhau dọc */}
                                    {dateOverlaps.map((ov, oIdx) => {
                                        const left = Math.max(0, Math.min(100, ((ov.startH - axisStart) / totalHours) * 100));
                                        const right = Math.max(0, Math.min(100, ((ov.endH - axisStart) / totalHours) * 100));
                                        const width = Math.max(0.5, right - left);
                                        return (
                                            <div
                                                key={oIdx}
                                                className="pointer-events-none absolute bottom-0 top-0 z-[1] border-x border-dashed border-sky-500/40 bg-sky-500/10"
                                                style={{ left: `${left}%`, width: `${width}%` }}
                                            />
                                        );
                                    })}

                                    {/* Thanh khung giờ thành viên */}
                                    {m.slotsOnDate && m.slotsOnDate.length > 0 ? (
                                        m.slotsOnDate.map((slot, sIdx) => {
                                            const left = Math.max(0, Math.min(100, ((slot.startH - axisStart) / totalHours) * 100));
                                            const right = Math.max(0, Math.min(100, ((slot.endH - axisStart) / totalHours) * 100));
                                            const width = Math.max(1, right - left);
                                            return (
                                                <div
                                                    key={sIdx}
                                                    className="absolute top-2 bottom-2 rounded-sm bg-teal-50 text-brand border border-brand shadow-xs flex items-center justify-center px-2 text-xs font-semibold whitespace-nowrap overflow-hidden text-ellipsis z-[5] hover:-translate-y-0.5 transition-transform"
                                                    style={{ left: `${left}%`, width: `${width}%` }}
                                                    title={`${displayName}: ${slot.startP.timeStr} - ${slot.endP.timeStr}`}
                                                >
                                                    <span>{slot.startP.timeStr} - {slot.endP.timeStr}</span>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        isMe ? (
                                            <button
                                                type="button"
                                                onClick={onOpenAvailabilityModal}
                                                className="absolute inset-0 flex items-center pl-4 text-left text-xs font-medium text-brand hover:underline"
                                                aria-label="Đặt khung giờ rảnh cho ngày này"
                                                title="Bấm để đặt lịch rảnh của bạn"
                                            >
                                                <CalendarPlus className="w-3.5 h-3.5 mr-1.5" />
                                                <span>Chưa đặt lịch ngày này - Bấm để thêm</span>
                                            </button>
                                        ) : (
                                            <div className="absolute inset-0 flex items-center pl-4 text-xs text-slate-400 italic">
                                                <span>Chưa đăng ký khung giờ ngày này</span>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tóm tắt & Hành động khi có khung giờ giao nhau - ẨN TRÊN MOBILE, CHỈ HIỆN TRÊN TABLET / DESKTOP */}
            {dateOverlaps.length > 0 && (
                <div className="hidden shrink-0 flex-col gap-1.5 rounded-sm border border-sky-200 bg-sky-50 p-2 sm:flex sm:flex-row sm:items-center sm:justify-between sm:gap-2.5 sm:p-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-sky-700" />
                        <span className="text-xs font-bold text-sky-900">
                            Cả nhóm cùng rảnh:
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {dateOverlaps.map((ov, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleCopySlotText(ov, idx)}
                                    className="group inline-flex items-center gap-1.5 rounded-sm bg-sky-700 px-2.5 py-1 text-xs font-bold text-white shadow-xs transition-all hover:bg-sky-800 active:scale-95"
                                    title="Nhấn để sao chép khung giờ này"
                                >
                                    <Clock className="w-3 h-3 text-sky-200" />
                                    <span>{ov.startP.timeStr} - {ov.endP.timeStr}</span>
                                    {copiedIndex === idx ? (
                                        <span className="inline-flex items-center gap-0.5 rounded-xs bg-white px-1 py-0.2 text-[10px] font-semibold text-sky-800">
                                            <Check className="w-2.5 h-2.5 text-sky-700" />
                                            Đã chép
                                        </span>
                                    ) : (
                                        <Copy className="w-3 h-3 text-sky-200 transition-colors group-hover:text-white" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        {onFillChatInput && dateOverlaps.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    const best = dateOverlaps[0];
                                    const text = `Kèo này chốt nhé cả nhóm: ${formatDateLabelVN(activeDate)} từ ${best.startP.timeStr} đến ${best.endP.timeStr} (Cả nhóm đều rảnh)!`;
                                    onFillChatInput(text);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-sm bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-sky-800 active:scale-95"
                                title="Gửi khung giờ chốt vào hộp chat nhóm"
                            >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Gửi vào Chat</span>
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
