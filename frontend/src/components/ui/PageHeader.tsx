import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export default function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="page-heading">
      <h1 tabIndex={-1} className="text-2xl font-bold text-slate-800">{title}</h1>
      {subtitle && <p className="text-slate-600 text-sm mt-2 leading-6">{subtitle}</p>}
    </div>
  );
}
