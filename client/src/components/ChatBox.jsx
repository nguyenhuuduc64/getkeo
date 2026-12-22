import React, { useRef } from 'react';
import { Send, Maximize2, Minimize2 } from 'lucide-react';
import { formatMessageTime, formatDisplayName } from '../utils/dateUtils';

export default function ChatBox({
    groupName = "",
    backgroundImage = null,
    userId,
    userProfile,
    members = [],
    messages = [],
    loadingMessages = false,
    inputMessage = "",
    setInputMessage,
    onSendMessage,
    sendingMessage = false,
    chatEndRef,
    mobileViewMode = 'split',
    onToggleMobileExpand = null
}) {
    const inputRef = useRef(null);
    const chatBackgroundStyle = backgroundImage
        ? { backgroundImage: `url("${backgroundImage}")` }
        : undefined;

    function handleSubmit(e) {
        e.preventDefault();
        if (!inputMessage.trim() || sendingMessage) return;
        onSendMessage(e);
        // Giữ focus trên ô input để bàn phím ảo liên tục mở như app chat native
        setTimeout(() => {
            inputRef.current?.focus();
        }, 10);
    }
    return (
        <aside
            aria-busy={sendingMessage}
            className="relative isolate flex h-full min-h-0 flex-col overflow-hidden rounded-sm border border-slate-200 bg-slate-50 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
        >
            {backgroundImage && (
                <>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 scale-105 bg-cover bg-center opacity-70 blur-[2px]"
                        style={chatBackgroundStyle}
                    />
                    <div className="pointer-events-none absolute inset-0 z-0 bg-white/50" aria-hidden="true" />
                </>
            )}
            {/* Header */}
            <div className={`relative z-10 flex shrink-0 items-center justify-between border-b border-slate-200 px-3 py-3 sm:px-4 ${backgroundImage ? 'bg-white/70 backdrop-blur-sm' : 'bg-white'}`}>
                <div className="min-w-0 pr-2">
                    <span className="block truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base" title={groupName ? `Trò chuyện · ${groupName}` : "Trò chuyện nhóm"}>
                        Trò chuyện
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{groupName || "Cùng lên kế hoạch"}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand"></span>
                        <span className="text-[11px] font-medium">Đang kết nối</span>
                    </div>

                    {onToggleMobileExpand && (
                        <button
                            type="button"
                            onClick={onToggleMobileExpand}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand lg:hidden"
                            title={mobileViewMode === 'chat' ? "Thu nhỏ về dạng chia đôi" : "Phóng to chat"}
                        >
                            {mobileViewMode === 'chat' ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                        </button>
                    )}
                </div>
            </div>

            {/* Danh sách tin nhắn phong cách Messenger */}
            <div className={`relative z-10 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 sm:p-4 ${backgroundImage ? 'bg-transparent' : 'bg-slate-50'}`}>
                {loadingMessages ? (
                    <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                        Đang tải tin nhắn...
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-light text-brand">
                            <Send className="h-4 w-4" />
                        </span>
                        <span className="text-sm font-semibold text-slate-700">Bắt đầu cuộc trò chuyện</span>
                        <span className="max-w-[220px] text-xs leading-5 text-slate-500">
                            Gửi lời nhắn đầu tiên để cùng chốt lịch với nhóm.
                        </span>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.senderId === userId;
                        const previousMessage = messages[index - 1];
                        const showSenderName = index === 0 || previousMessage?.senderId !== msg.senderId;
                        const memberMatch = members.find(m => m.userId === msg.senderId);

                        let candidateName = null;
                        if (isMe && userProfile?.fullName) {
                            const cleaned = formatDisplayName(userProfile.fullName, null);
                            if (cleaned) candidateName = cleaned;
                        }
                        if (!candidateName && memberMatch?.userName) {
                            const cleaned = formatDisplayName(memberMatch.userName, null);
                            if (cleaned) candidateName = cleaned;
                        }
                        if (!candidateName && msg.senderName) {
                            const cleaned = formatDisplayName(msg.senderName, null);
                            if (cleaned) candidateName = cleaned;
                        }
                        const senderDisplayName = candidateName || (isMe ? "Bạn" : "Thành viên");
                        const initial = senderDisplayName.charAt(0).toUpperCase() || "T";
                        const timeDisplay = formatMessageTime(msg.createdAt);

                        return (
                            <div
                                key={msg.messageId || index}
                                className={`flex gap-1.5 sm:gap-2 max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : 'self-start flex-row'}`}
                            >
                                <div
                                    aria-hidden="true"
                                    className="mb-3 flex h-8 w-8 shrink-0 self-end items-center justify-center rounded-full border border-brand/15 bg-brand-light text-xs font-semibold text-brand sm:mb-4"
                                    title={senderDisplayName}
                                >
                                    {initial}
                                </div>

                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    {showSenderName && (
                                        <span className="mb-0.5 ml-1.5 text-[11px] font-medium text-slate-500">
                                            {senderDisplayName}
                                        </span>
                                    )}

                                    <div
                                        className={`break-words px-3.5 py-2.5 text-sm leading-5 ${
                                            isMe
                                                ? 'rounded-2xl rounded-br-md bg-brand text-white'
                                                : 'rounded-2xl rounded-bl-md border border-slate-200 bg-white text-slate-800'
                                        }`}
                                    >
                                        {msg.content}
                                    </div>

                                    <div className="mt-1 flex items-center gap-1 px-1.5 text-[10px] text-slate-500">
                                        {timeDisplay && <span>{timeDisplay}</span>}
                                        {msg.pending && <span className="text-amber-600 font-medium">Đang gửi...</span>}
                                        {msg.error && <span className="text-rose-600 font-medium">Lỗi gửi</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Khung nhập tin nhắn phong cách Messenger (bo tròn pill) */}
            <form onSubmit={handleSubmit} aria-busy={sendingMessage} className={`relative z-10 flex shrink-0 items-center gap-2 border-t border-slate-200 p-3 sm:p-4 ${backgroundImage ? 'bg-white/75 backdrop-blur-sm' : 'bg-white'}`}>
                <label htmlFor="group-chat-message" className="sr-only">
                    Nhập tin nhắn
                </label>
                <input
                    ref={inputRef}
                    id="group-chat-message"
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onFocus={() => {
                        setTimeout(() => {
                            chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }, 200);
                    }}
                    placeholder="Nhập tin nhắn..."
                    aria-label="Nhập tin nhắn"
                    className="min-h-11 min-w-0 flex-1 rounded-sm border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 placeholder:text-slate-400"
                />
                <button
                    type="submit"
                    onMouseDown={(e) => e.preventDefault()}
                    onTouchStart={(e) => e.preventDefault()}
                    disabled={sendingMessage || !inputMessage.trim()}
                    aria-label="Gửi tin nhắn"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-brand text-white shadow-sm transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                    title="Gửi tin nhắn"
                >
                    <Send className="h-4 w-4" />
                </button>
            </form>
        </aside>
    );
}
