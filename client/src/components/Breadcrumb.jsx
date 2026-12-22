// src/components/Breadcrumb.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
    return (
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-hidden text-sm text-slate-500">
            <Link 
                to="/" 
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg pr-2 font-medium text-slate-500 transition-colors hover:text-brand"
                title="Trang chủ"
            >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Trang chủ</span>
            </Link>

            {items.map((item, idx) => {
                const isLast = idx === items.length - 1;
                return (
                    <React.Fragment key={idx}>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {item.to && !isLast ? (
                            <Link 
                                to={item.to} 
                                className="shrink-0 rounded-lg font-medium text-slate-500 transition-colors hover:text-brand"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span 
                                className="max-w-[180px] truncate font-medium text-slate-700 sm:max-w-xs"
                                title={item.label}
                            >
                                {item.label}
                            </span>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
}
