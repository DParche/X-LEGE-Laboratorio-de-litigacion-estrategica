import React, { memo } from 'react';

interface CardProps {
  title: React.ReactNode;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, children, icon, className = '' }) => {
  return (
    <div className={`bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden w-full ${className}`}>
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          {icon}
          <h3 className="text-xl font-bold text-slate-800 flex items-center">{title}</h3>
        </div>
        <div className="text-slate-600 space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export default memo(Card);