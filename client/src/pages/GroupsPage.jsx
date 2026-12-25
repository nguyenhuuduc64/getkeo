// src/pages/GroupsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Plus,
    LogIn,
    RefreshCw,
    Search
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyGroups, createGroup, joinGroup, connectGroupsSocket } from '../api/client';
import CreateGroupModal from '../components/CreateGroupModal';
import JoinGroupModal from '../components/JoinGroupModal';
import GroupCard from '../components/GroupCard';
import GroupsFooter from '../components/GroupsFooter';
import DestinationGallery from '../components/DestinationGallery';
import travelHero from '../assets/thumbnail.avif';
import useDebounce from '../hooks/useDebounce';

export default function GroupsPage({ user }) {
    const navigate = useNavigate();
    const userId = user?.userId || user?.username;

    const [groups, setGroups] = useState([]);
    const [loadingGroups, setLoadingGroups] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isJoinOpen, setIsJoinOpen] = useState(false);
    const [creatingGroup, setCreatingGroup] = useState(false);
    const [joiningGroup, setJoiningGroup] = useState(false);

    // Copy code state
    const [copiedGroupId, setCopiedGroupId] = useState(null);
    const debouncedSearchQuery = useDebounce(searchQuery, 250);
    const normalizedSearchQuery = debouncedSearchQuery.trim().toLocaleLowerCase();
    const filteredGroups = groups.filter((group) =>
        `${group.name || ''} ${group.groupId || ''}`.toLocaleLowerCase().includes(normalizedSearchQuery)
    );

    useEffect(() => {
        loadGroups();
    }, []);

    const groupIds = groups.map((group) => group.groupId).join(',');
    useEffect(() => {
        if (!groupIds) return undefined;
        const socket = connectGroupsSocket(groupIds.split(','), (updated) => {
            setGroups((current) => current.map((group) => (
                group.groupId === updated.groupId
                    ? { ...group, backgroundImage: updated.backgroundImage }
                    : group
            )));
        });
        return () => socket.disconnect();
    }, [groupIds]);

    async function loadGroups() {
        setLoadingGroups(true);
        try {
            const data = await getMyGroups();
            setGroups(data.groups || []);
        } catch (err) {
            console.error("Lỗi tải danh sách nhóm:", err);
            toast.error("Lỗi tải danh sách nhóm: " + err.message);
        } finally {
            setLoadingGroups(false);
        }
    }

    async function handleCreateGroup(name) {
        setCreatingGroup(true);
        try {
            const data = await createGroup(name);
            const created = data.group;
            setIsCreateOpen(false);
            toast.success(`Đã tạo nhóm "${created.name}" thành công (Mã: ${created.groupId})`);
            navigate(`/groups/${created.groupId}`);
        } catch (err) {
            toast.error("Lỗi khi tạo nhóm: " + err.message);
        } finally {
            setCreatingGroup(false);
        }
    }

    async function handleJoinGroup(code) {
        setJoiningGroup(true);
        try {
            const data = await joinGroup(code);
            const joined = data.group;
            setIsJoinOpen(false);
            toast.success(`Đã tham gia nhóm "${joined.name}" thành công!`);
            navigate(`/groups/${joined.groupId}`);
        } catch (err) {
            toast.error(err.message || "Không thể tham gia nhóm");
        } finally {
            setJoiningGroup(false);
        }
    }

    function handleCopyCode(code, e) {
        e.stopPropagation();
        if (!code) return;
        navigator.clipboard.writeText(code);
        setCopiedGroupId(code);
        toast.success(`Đã chép mã: ${code}`, { duration: 2000 });
        setTimeout(() => setCopiedGroupId(null), 2000);
    }

    return (
        <div className="flex w-full min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pb-6">
            {/* Page Header */}
            <div id="groups-home" className="relative isolate flex min-h-[460px] w-full shrink-0 flex-col justify-center overflow-hidden bg-slate-950 sm:min-h-[480px]">
                <img
                    src={travelHero}
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_53%]"
                />
                <div className="absolute inset-0 -z-10 bg-slate-950/50" aria-hidden="true" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/35 via-transparent to-slate-950/10" aria-hidden="true" />

                <div className="relative z-10 mx-auto flex min-h-[460px] w-full max-w-[1216px] items-center px-4 py-6 sm:min-h-[480px] sm:px-6 sm:py-7 xl:px-8">
                    <div className="max-w-xl">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85">
                            Lịch nhóm
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                            Nhóm của bạn
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-white/85">
                            Chọn nhóm để xem lịch rảnh chung, hoặc tạo một nhóm mới để bắt đầu.
                        </p>
                        {!loadingGroups && groups.length > 0 && (
                            <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/85">
                                <span className="font-semibold text-white">{groups.length}</span>
                                <span>nhóm đang tham gia</span>
                            </p>
                        )}
                    </div>

                </div>
            </div>

            <div id="group-actions-section" className="sticky top-0 z-30 w-full shrink-0 bg-[#F6E7D2] shadow-sm">
                <div className="mx-auto w-full max-w-[1216px] px-4 py-4 sm:px-6 sm:py-5 xl:px-8">
                    <div id="group-actions" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <label className="relative block w-full sm:max-w-sm">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Tìm theo tên hoặc mã nhóm"
                                aria-label="Tìm nhóm theo tên hoặc mã"
                                className="min-h-11 w-full rounded-sm border border-slate-300 bg-slate-100 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20"
                            />
                        </label>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={loadGroups}
                                disabled={loadingGroups}
                                aria-label="Làm mới danh sách nhóm"
                                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                                title="Tải lại danh sách nhóm"
                            >
                                <RefreshCw className={`h-4 w-4 ${loadingGroups ? 'animate-spin-custom' : ''}`} />
                                <span className="hidden sm:inline">Làm mới</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsCreateOpen(true)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Tạo nhóm</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsJoinOpen(true)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors"
                            >
                                <LogIn className="h-4 w-4" />
                                <span>Nhập mã nhóm</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto w-full max-w-[1216px] px-4 sm:px-6 xl:px-8">
            <div id="group-list" aria-busy={searchQuery.trim() !== debouncedSearchQuery.trim()}>
            {/* Danh sách các nhóm */}
            {loadingGroups ? (
                <div className="rounded-sm border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
                    <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin-custom text-brand" />
                    <span>Đang tải danh sách nhóm...</span>
                </div>
            ) : groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 rounded-sm border border-dashed border-[#cbd9d2] bg-white px-6 py-16 text-center sm:py-20">
                    <div className="flex h-16 w-16 items-center justify-center rounded-sm bg-brand-light text-brand">
                        <Users className="h-7 w-7" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight text-slate-900">Bắt đầu bằng một nhóm</h3>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Tạo nhóm mới hoặc nhập mã được chia sẻ để cùng tìm khung giờ phù hợp.
                        </p>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsCreateOpen(true)}
                            className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Tạo nhóm mới</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsJoinOpen(true)}
                            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Tham gia bằng mã</span>
                        </button>
                    </div>
                </div>
            ) : filteredGroups.length === 0 ? (
                <div className="search-results-panel flex flex-col items-center justify-center border-y border-slate-200 bg-white px-6 text-center">
                    <Search className="mx-auto mb-3 h-6 w-6 text-slate-400" aria-hidden="true" />
                    <p className="text-sm text-slate-600">Không tìm thấy nhóm phù hợp.</p>
                    <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="mt-3 text-sm font-medium text-brand hover:text-brand-hover"
                    >
                        Xóa nội dung tìm kiếm
                    </button>
                </div>
            ) : (
                <div className="search-results-panel border-y border-slate-200 bg-white">
                    <div className="mx-auto w-full max-w-[1216px] px-4 py-2 sm:px-6 sm:py-3 xl:px-8">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {filteredGroups.map((group) => (
                                <GroupCard
                                    key={group.groupId}
                                    group={group}
                                    isOwner={group.ownerId === userId}
                                    copiedGroupId={copiedGroupId}
                                    onCopyCode={handleCopyCode}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal tạo nhóm mới (popup form) */}
            <CreateGroupModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onCreateGroup={handleCreateGroup}
                loading={creatingGroup}
            />

            {/* Modal tham gia nhóm (popup form) */}
            <JoinGroupModal
                isOpen={isJoinOpen}
                onClose={() => setIsJoinOpen(false)}
                onJoinGroup={handleJoinGroup}
                loading={joiningGroup}
            />
            </div>
            </div>
            <DestinationGallery />
            <GroupsFooter
                onCreateGroup={() => setIsCreateOpen(true)}
                onJoinGroup={() => setIsJoinOpen(true)}
            />
        </div>
    );
}
