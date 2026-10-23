import React from 'react';
import { Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';

export interface BreadcrumbItemConfig {
  title?: string;
  label?: string;
  path?: string;
}

export interface HeritagePageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItemConfig[];
  actions?: React.ReactNode;
  badgeText?: string;
}

export const HeritagePageHeader: React.FC<HeritagePageHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs = [],
  actions,
  badgeText,
}) => {
  const breadcrumbItems = [
    {
      title: (
        <Link to="/" className="text-[#4B5563] hover:text-[#8B1E1E] font-medium text-[13px]">
          Trang Chủ Di Sản
        </Link>
      ),
    },
    ...breadcrumbs.map((item) => {
      const displayLabel = item.title || item.label || '';
      return {
        title: item.path ? (
          <Link to={item.path} className="text-[#4B5563] hover:text-[#8B1E1E] font-medium text-[13px]">
            {displayLabel}
          </Link>
        ) : (
          <span className="text-[#8B1E1E] font-semibold text-[13px]">{displayLabel}</span>
        ),
      };
    }),
  ];

  return (
    <div className="bg-white border border-[#E5DCCB] border-t-4 border-t-[#8B1E1E] rounded-lg px-5 py-4 mb-5 shadow-xs">
      <div className="mb-2">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-[#1A365D] tracking-tight m-0">
              {title}
            </h1>
            {badgeText && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-[#F4EFE6] text-[#8B1E1E] border border-[#E5DCCB]">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[13px] text-[#4B5563] mt-1 mb-0 max-w-3xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>}
      </div>
    </div>
  );
};
export default HeritagePageHeader;
