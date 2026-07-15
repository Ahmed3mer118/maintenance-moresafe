import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const STATUS_COLORS = {
  new: 'bg-slate-50 text-slate-700 border-slate-200/90',
  assigned: 'bg-gray-50 text-gray-600 border-gray-200/90',
  accepted: 'bg-slate-50 text-slate-700 border-slate-200/90',
  in_progress: 'bg-amber-50 text-amber-800 border-amber-200/80',
  waiting_materials: 'bg-amber-50 text-amber-900 border-amber-200/80',
  under_review: 'bg-violet-50/95 text-violet-800 border-violet-200/80',
  approved: 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80',
  closed: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80',
  rejected: 'bg-red-50/90 text-red-800 border-red-200/80',
  needs_rework: 'bg-red-50/90 text-red-800 border-red-200/80',
  cancelled: 'bg-gray-50 text-gray-600 border-gray-200/90',
  not_started: 'bg-slate-50 text-slate-700 border-slate-200/90',
  completed: 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80',
};

export function formatStatus(status) {
  return status?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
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
