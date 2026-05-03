import React from 'react';

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  onClick?: () => void;
  isActive?: boolean;
  href?: string;
}

export const ActionCard: React.FC<ActionCardProps> = ({ icon, title, description, onClick, isActive, href }) => {
  const innerContent = (
    <div className="flex w-full items-center gap-3 relative z-10">
      <div className={`p-2.5 rounded-lg border transition-all duration-200 shrink-0 ${isActive ? 'bg-blue-50/50 border-blue-100 text-blue-600 shadow-sm' : 'bg-gray-50 border-gray-100 text-gray-500 group-hover:bg-blue-50/50 group-hover:border-blue-100 group-hover:text-blue-500'}`}>
        {icon}
      </div>
      <div className="flex flex-col text-left overflow-hidden">
        <span className={`font-semibold text-sm leading-tight truncate transition-colors duration-200 ${isActive ? 'text-blue-700 font-bold' : 'text-gray-900 group-hover:text-blue-600'}`}>
          {title}
        </span>
        {description && (
          <span className={`text-[11px] leading-snug line-clamp-2 mt-0.5 ${isActive ? 'text-gray-600' : 'text-gray-500'}`}>
            {description}
          </span>
        )}
      </div>
    </div>
  );

  const className = `group w-full p-3 rounded-xl transition-all duration-200 cursor-pointer text-left ${isActive ? 'rotating-light-active' : 'bg-white border-gray-200 border hover:border-blue-300 hover:shadow-sm hover:-translate-y-0.5'}`;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      onClick={onClick}
      className={className}
    >
      {innerContent}
    </button>
  );
};
