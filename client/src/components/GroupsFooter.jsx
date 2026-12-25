import React from 'react';
import { ArrowUp, CalendarDays } from 'lucide-react';
import logoMark from '../assets/logo-mark.png';

const linkClassName = 'flex min-h-11 items-center text-sm text-slate-600 transition-colors hover:text-brand focus-visible:text-brand';
const currentYear = new Date().getFullYear();

export default function GroupsFooter({ onCreateGroup, onJoinGroup }) {
    return (
        <footer aria-label="Chân trang" className="mx-auto w-full">
            <div className="overflow-hidden rounded-sm border border-slate-200 border-t-[3px] border-t-slate-900 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.06)]">
                <div className="grid gap-10 px-6 py-9 sm:px-8 lg:grid-cols-[1.1fr_2fr] lg:gap-12 lg:px-12 lg:py-11">
                    <div className="max-w-xs">
                        <a href="#groups-home" className="inline-flex items-center gap-3">
                            <img src={logoMark} alt="" className="h-10 w-10 object-contain" />
                            <span className="text-lg font-semibold tracking-tight text-slate-950">Trippy</span>
                        </a>
                        <p className="mt-4 text-sm leading-6 text-slate-600">
                            Hẹn lịch cùng nhóm dễ dàng hơn — để mọi người có thêm thời gian gặp nhau.
                        </p>
                        <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                            <CalendarDays className="h-4 w-4 text-brand" aria-hidden="true" />
                            <span>Lịch nhóm, gọn trong một nơi</span>
                        </div>
                    </div>

                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        <section aria-labelledby="footer-navigation-title">
                            <h2 id="footer-navigation-title" className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                                Khám phá
                            </h2>
                            <nav className="mt-3 flex flex-col">
                                <a href="#groups-home" className={linkClassName}>Trang nhóm</a>
                                <a href="#group-actions" className={linkClassName}>Tìm nhóm</a>
                                <a href="#group-list" className={linkClassName}>Danh sách nhóm</a>
                            </nav>
                        </section>

                        <section aria-labelledby="footer-getting-started-title">
                            <h2 id="footer-getting-started-title" className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                                Bắt đầu
                            </h2>
                            <div className="mt-3 flex flex-col items-start">
                                <button type="button" onClick={onCreateGroup} className={linkClassName}>
                                    Tạo nhóm mới
                                </button>
                                <button type="button" onClick={onJoinGroup} className={linkClassName}>
                                    Tham gia bằng mã
                                </button>
                            </div>
                        </section>

                        <section aria-labelledby="footer-how-title">
                            <h2 id="footer-how-title" className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                                Cách hoạt động
                            </h2>
                            <ol className="mt-3 space-y-3 text-sm text-slate-600">
                                <li className="flex items-start gap-2.5">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-[11px] font-semibold text-brand">1</span>
                                    <span>Tạo nhóm hoặc tham gia bằng mã.</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-[11px] font-semibold text-brand">2</span>
                                    <span>Chia sẻ thời gian bạn rảnh.</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-[11px] font-semibold text-brand">3</span>
                                    <span>Cùng chọn lúc phù hợp nhất.</span>
                                </li>
                            </ol>
                        </section>
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
                    <p>© {currentYear} Trippy. Hẹn lịch cùng nhau.</p>
                    <a href="#groups-home" className="inline-flex min-h-9 items-center gap-2 font-medium text-slate-600 transition-colors hover:text-brand">
                        Về đầu trang
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                </div>
            </div>
        </footer>
    );
}
