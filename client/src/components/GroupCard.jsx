import React from 'react';
import { Link } from 'react-router-dom';
import {
    Check,
    ChevronRight,
    Clock,
    Copy,
    Users,
} from 'lucide-react';
import { getPublicAssetUrl } from '../api/client';
import { formatDateTimeVN } from '../utils/dateUtils';
import defaultGroupBackground from '../assets/thumbnail.avif';

export default function GroupCard({
    group,
    isOwner,
    copiedGroupId,
    onCopyCode,
}) {
    const backgroundUrl = group.backgroundImage
        ? getPublicAssetUrl(group.backgroundImage)
        : defaultGroupBackground;
    const backgroundStyle = {
        backgroundImage: `linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.28) 38%, rgba(15,23,42,0.92) 100%), url("${backgroundUrl}")`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
    };
    const createdFormatted = group.createdAt ? formatDateTimeVN(group.createdAt) : null;

    return (
        <article
            className="group relative isolate z-0 flex min-h-[310px] flex-col justify-between rounded-sm border border-white/30 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.10)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.16)] motion-reduce:transform-none sm:p-5"
            style={backgroundStyle}
        >
            <div className="absolute inset-0 -z-10 rounded-sm bg-gradient-to-b from-slate-950/10 via-slate-950/10 to-slate-950/40" aria-hidden="true" />

            <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/60 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        Nhóm
                    </span>
                    {isOwner && (
                        <span className="rounded-sm border border-white/35 bg-slate-950/30 px-2.5 py-1 text-[11px] font-semibold text-white">
                            Chủ nhóm
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-auto pt-16 text-white">
                <h2 className="truncate text-xl font-semibold tracking-tight sm:text-2xl" title={group.name}>
                    <Link
                        to={`/groups/${group.groupId}`}
                        className="rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                        {group.name}
                    </Link>
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/85">
                    {createdFormatted && (
                        <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Tạo ngày {createdFormatted.dateStr}
                        </span>
                    )}
                    <span className="font-mono tracking-wider">Mã {group.groupId}</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/30 pt-3">
                    <button
                        type="button"
                        onClick={(event) => onCopyCode(group.groupId, event)}
                        className="relative z-10 inline-flex min-h-10 items-center gap-2 rounded-sm border border-white/45 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                        title="Sao chép mã nhóm"
                    >
                        {copiedGroupId === group.groupId ? (
                            <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>Đã chép</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                <span>Sao chép mã</span>
                            </>
                        )}
                    </button>
                    <Link
                        to={`/groups/${group.groupId}`}
                        className="relative z-10 inline-flex min-h-10 items-center gap-2 rounded-sm bg-white px-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                        Mở lịch nhóm
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
