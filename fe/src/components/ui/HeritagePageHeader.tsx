import React from 'react';
import { Breadcrumb } from 'antd';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();

  const breadcrumbItems = [
    {
      title: (
        <Link
          to="/"
          className="text-heritage-subtext hover:text-heritage-red font-medium text-[13px] transition-colors"
        >
          {t('pageHeader.home')}
        </Link>
      ),
    },
    ...breadcrumbs.map((item) => {
      const displayLabel = item.title || item.label || '';
      return {
        title: item.path ? (
          <Link
            to={item.path}
            className="text-heritage-subtext hover:text-heritage-red font-medium text-[13px] transition-colors"
          >
            {displayLabel}
          </Link>
        ) : (
          <span className="text-heritage-red font-semibold text-[13px]">{displayLabel}</span>
        ),
      };
    }),
  ];

  return (
    <div className="bg-heritage-surfaceElevated border border-heritage-border rounded-lg px-5 py-4 mb-5">
      <div className="mb-2">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-heritage-indigo tracking-tight m-0">
              {title}
            </h1>
            {badgeText && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-heritage-surface text-heritage-red border border-heritage-border">
                {badgeText}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[13px] text-heritage-subtext mt-1 mb-0 max-w-3xl leading-relaxed">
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
