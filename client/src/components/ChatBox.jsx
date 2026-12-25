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
            className="chatbox-glass relative isolate flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border shadow-[0_16px_40px_rgba(15,23,42,0.10)]"
        >
            {backgroundImage && (
                <>
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0 scale-105 bg-cover bg-center opacity-90"
                        style={chatBackgroundStyle}
                    />
                    <div className="chatbox-wallpaper-overlay pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
                </>
            )}
            {/* Header */}
            <div className="chatbox-glass-surface relative z-10 flex shrink-0 items-center justify-between border-b px-4 py-3.5 sm:px-5">
                <div className="min-w-0 pr-2">
                    <span className="block truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base" title={groupName ? `Trò chuyện · ${groupName}` : "Trò chuyện nhóm"}>
                        Trò chuyện
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{groupName || "Cùng lên kế hoạch"}</span>
                </div>
                <div className="flex items-center gap-2">
                    {onToggleMobileExpand && (
                        <button
                            type="button"
                            onClick={onToggleMobileExpand}
                            className="chatbox-glass-control inline-flex h-10 w-10 items-center justify-center rounded-xl text-brand transition lg:hidden"
                            title={mobileViewMode === 'chat' ? "Thu nhỏ về dạng chia đôi" : "Phóng to chat"}
                        >
                            {mobileViewMode === 'chat' ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                        </button>
                    )}
                </div>
            </div>

            {/* Danh sách tin nhắn phong cách Messenger */}
            <div className="chatbox-glass-messages chatbox-message-list relative z-10 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3.5 sm:p-5">
                {loadingMessages ? (
                    <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                        Đang tải tin nhắn...
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand shadow-sm">
                            <Send className="h-4 w-4" />
                        </span>
                        <span className="text-sm font-semibold text-slate-800">Bắt đầu cuộc trò chuyện</span>
                        <span className="max-w-[220px] text-xs leading-5 text-slate-500">
                            Gửi lời nhắn đầu tiên để cùng chốt lịch với nhóm.
                        </span>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isMe = msg.senderId === userId;
                        const previousMessage = messages[index - 1];
                        const nextMessage = messages[index + 1];
                        const isFirstInSenderGroup = index === 0 || previousMessage?.senderId !== msg.senderId;
                        const isLastInSenderGroup = index === messages.length - 1 || nextMessage?.senderId !== msg.senderId;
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
                                className={`flex max-w-[88%] gap-2 sm:gap-2.5 ${isMe ? 'self-end flex-row-reverse' : 'self-start flex-row'}`}
                            >
                                {isFirstInSenderGroup ? (
                                    <div
                                        aria-hidden="true"
                                        className="mb-3 flex h-8 w-8 shrink-0 self-end items-center justify-center rounded-full border border-brand/20 bg-white text-xs font-semibold text-brand shadow-sm sm:mb-4"
                                        title={senderDisplayName}
                                    >
                                        {initial}
                                    </div>
                                ) : (
                                    <div aria-hidden="true" className="h-8 w-8 shrink-0" />
                                )}

                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    {isFirstInSenderGroup && (
                                        <span className="mb-1 ml-2 text-[11px] font-semibold tracking-wide text-slate-500">
                                            {senderDisplayName}
                                        </span>
                                    )}

                                    <div
                                        className={`break-words px-4 py-3 text-sm leading-5 shadow-sm ${
                                            isMe
                                                ? 'chatbox-glass-own-bubble rounded-2xl rounded-br-md'
                                                : 'chatbox-glass-other-bubble rounded-2xl rounded-bl-md border'
                                        }`}
                                    >
                                        {msg.content}
                                    </div>

                                    {((isLastInSenderGroup && timeDisplay) || msg.pending || msg.error) && (
                                        <div className="mt-1.5 flex items-center gap-1.5 px-2 text-[10px] text-slate-500">
                                            {isLastInSenderGroup && timeDisplay && <span>{timeDisplay}</span>}
                                            {msg.pending && <span className="text-amber-600 font-medium">Đang gửi...</span>}
                                            {msg.error && <span className="text-rose-600 font-medium">Lỗi gửi</span>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Khung nhập tin nhắn phong cách Messenger (bo tròn pill) */}
            <form onSubmit={handleSubmit} aria-busy={sendingMessage} className="chatbox-glass-surface relative z-10 flex shrink-0 items-center gap-2.5 border-t p-3.5 sm:p-4">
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
                    className="chatbox-glass-input min-h-11 min-w-0 flex-1 rounded-full border px-4 py-2.5 text-sm text-slate-800 shadow-inner transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 placeholder:text-slate-400"
                />
                <button
                    type="submit"
                    onMouseDown={(e) => e.preventDefault()}
                    onTouchStart={(e) => e.preventDefault()}
                    disabled={sendingMessage || !inputMessage.trim()}
                    aria-label="Gửi tin nhắn"
                    className="chatbox-glass-control inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-brand transition duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Gửi tin nhắn"
                >
                    <Send className="h-4 w-4" />
                </button>
            </form>
        </aside>
    );
}
