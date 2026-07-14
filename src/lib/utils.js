import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const STATUS_COLORS = {
  new: 'bg-black text-white',
  assigned: 'bg-gray-500 text-white',
  accepted: 'bg-blue-500 text-white',
  in_progress: 'bg-yellow-500 text-black',
  waiting_materials: 'bg-orange-500 text-white',
  under_review: 'bg-purple-500 text-white',
  approved: 'bg-green-500 text-white',
  closed: 'bg-green-800 text-white',
  rejected: 'bg-red-500 text-white',
  needs_rework: 'bg-red-500 text-white',
  cancelled: 'bg-gray-500 text-white',
  not_started: 'bg-black text-white',
  completed: 'bg-green-500 text-white',
};

export function formatStatus(status) {
  return status?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  // Use relative path — Vite proxies /uploads to backend; avoids wrong origin + auth errors
  return url.startsWith('/') ? url : `/${url}`;
}

export function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
