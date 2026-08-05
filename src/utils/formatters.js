// src/utils/formatters.js
export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === undefined || amount === null) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString));
};

export const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'Applied':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'Reviewed':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'Accepted':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'Rejected':
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};