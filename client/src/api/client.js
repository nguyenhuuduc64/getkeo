import { API_URL, SOCKET_URL } from '../config';
import { io } from 'socket.io-client';

export async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = sessionStorage.getItem('lenkeo_token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    if (options.body && !isFormData && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });
    if (response.status === 204) return null;

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(result.error || `Yêu cầu thất bại (${response.status}).`);
        error.status = response.status;
        throw error;
    }
    return result;
}

export const getMyGroups = () => apiRequest('/groups');
export const createGroup = (name) => apiRequest('/groups', {
    method: 'POST',
    body: JSON.stringify({ name }),
});
export const joinGroup = (groupId) => apiRequest(`/groups/${encodeURIComponent(groupId)}/join`, {
    method: 'POST',
});
export const updateGroupBackground = (groupId, image) => {
    const body = new FormData();
    body.append('background', image);
    return apiRequest(`/groups/${encodeURIComponent(groupId)}/background`, {
        method: 'PUT',
        body,
    });
};
export const removeGroupBackground = (groupId) => apiRequest(
    `/groups/${encodeURIComponent(groupId)}/background`,
    { method: 'DELETE' },
);
export function getPublicAssetUrl(assetPath) {
    const apiOrigin = new URL(API_URL, window.location.origin).origin;
    return new URL(assetPath, apiOrigin).toString();
}
export const getGroupMembers = (groupId) => apiRequest(`/groups/${encodeURIComponent(groupId)}/members`);
export const setAvailability = (groupId, userName, timeSlots) => apiRequest(
    `/groups/${encodeURIComponent(groupId)}/availability`,
    { method: 'PUT', body: JSON.stringify({ userName, timeSlots }) },
);
export const calculateOverlap = (groupId) => apiRequest(`/groups/${encodeURIComponent(groupId)}/overlap`);
export const getGroupMessages = (groupId, limit = 50) => apiRequest(
    `/groups/${encodeURIComponent(groupId)}/messages?limit=${limit}`,
);
export const sendGroupMessage = (groupId, content) => apiRequest(
    `/groups/${encodeURIComponent(groupId)}/messages`,
    { method: 'POST', body: JSON.stringify({ content }) },
);
export const deleteGroup = (groupId) => apiRequest(`/groups/${encodeURIComponent(groupId)}`, {
    method: 'DELETE',
});
export const leaveGroup = (groupId) => apiRequest(
    `/groups/${encodeURIComponent(groupId)}/membership`,
    { method: 'DELETE' },
);
export const deleteAccount = () => apiRequest('/auth/me', { method: 'DELETE' });

export function connectGroupSocket(groupId) {
    const socket = io(SOCKET_URL, {
        auth: { token: sessionStorage.getItem('lenkeo_token') },
        transports: ['websocket'],
    });
    socket.on('connect', () => {
        socket.emit('group:join', groupId, (result) => {
            if (result?.error) console.error('Không thể tham gia kênh realtime:', result.error);
        });
    });
    return socket;
}

export function connectGroupsSocket(groupIds, onBackgroundUpdated) {
    const socket = io(SOCKET_URL, {
        auth: { token: sessionStorage.getItem('lenkeo_token') },
        transports: ['websocket'],
    });
    socket.on('connect', () => {
        groupIds.forEach((groupId) => {
            socket.emit('group:join', groupId, (result) => {
                if (result?.error) console.error('Không thể tham gia kênh realtime:', result.error);
            });
        });
    });
    socket.on('background:updated', onBackgroundUpdated);
    return socket;
}
