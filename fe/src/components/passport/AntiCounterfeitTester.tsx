import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from 'antd';
import {
  ShieldCheck,
  ShieldAlert,
  MapPin,
  AlertTriangle,
  RefreshCw,
  Crosshair,
  Wifi,
  FlaskConical,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { apiClient } from '../../services/apiClient';

interface AuditLogEntry {
  id: number;
  city?: string;
  country?: string;
  accuracyLevel?: string;
  accuracyMeters?: number;
  warningNote?: string;
  isAnomaly?: boolean;
  scannedAt: string;
}

interface ScanApiResult {
  status?: string;
}

interface AntiCounterfeitTesterProps {
  passportCode: string;
  currentStatus: string;
  scanCount: number;
  onScanCompleted: () => void;
}

type AlertSeverity = 'danger' | 'warning' | 'success';

export const AntiCounterfeitTester: React.FC<AntiCounterfeitTesterProps> = ({
  passportCode,
  currentStatus,
  scanCount,
  onScanCompleted,
}) => {
  const { t, i18n } = useTranslation('discovery');
  const locale = i18n.language === 'en' ? 'en-US' : 'vi-VN';

  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [alertState, setAlertState] = useState<{ severity: AlertSeverity; message: string } | null>(null);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setLogsError(null);
      const res = await apiClient.get<unknown, { data?: AuditLogEntry[] }>(
        `/public/passports/${passportCode}/audit-logs`
      );
      setLogs(Array.isArray(res?.data) ? res.data : []);
    } catch {
      setLogsError(t('antiCounterfeit.logsError'));
    } finally {
      setLoading(false);
    }
  }, [passportCode, t]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, scanCount]);

  const handleScan = async (
    city: string,
    lat: number,
    lon: number,
    country: string,
    accuracyLevel: string,
    accuracyMeters?: number
  ) => {
    try {
      setSimulating(true);
      setAlertState(null);
      const res = await apiClient.post<unknown, { data?: ScanApiResult }>(
        `/public/passports/${passportCode}/scan`,
        {
          passportCode,
          city,
          latitude: lat,
          longitude: lon,
          country,
          accuracyLevel,
          accuracyMeters,
        }
      );

      if (res?.data?.status === 'BLOCKED_COUNTERFEIT' || res?.data?.status === 'FLAGGED_ANOMALY') {
        setAlertState({
          severity: 'danger',
          message: t('antiCounterfeit.msgBlocked', { city }),
        });
      } else if (accuracyLevel === 'GEOIP_LOW_ACCURACY') {
        setAlertState({
          severity: 'warning',
          message: t('antiCounterfeit.msgWarn', { city }),
        });
      } else {
        setAlertState({
          severity: 'success',
          message: t('antiCounterfeit.msgOk', { city }),
        });
      }

      onScanCompleted();
      fetchLogs();
    } catch (err: unknown) {
      Modal.error({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: {
          style: {
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-ink-inverse)',
          },
        },
        content: err instanceof Error ? err.message : t('antiCounterfeit.scanError'),
      });
    } finally {
      setSimulating(false);
    }
  };

  const handleRealGpsScan = () => {
    if (!navigator.geolocation) {
      Modal.warning({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: {
          style: {
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-ink-inverse)',
          },
        },
        content: t('antiCounterfeit.gpsUnsupported'),
      });
      return;
    }
    setSimulating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleScan(
          'Vị trí GPS thực tế',
          pos.coords.latitude,
          pos.coords.longitude,
          'VN',
          'GPS_HIGH_ACCURACY',
          pos.coords.accuracy
        );
      },
      (err) => {
        setSimulating(false);
        Modal.error({
          title: 'BHTT',
          zIndex: 10010,
          okButtonProps: {
            style: {
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary)',
              color: 'var(--color-ink-inverse)',
            },
          },
          content: t('antiCounterfeit.gpsError', { message: err.message }),
        });
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="bg-heritage-surfaceElevated p-6 rounded-2xl border border-heritage-border shadow-heritage-card space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-heritage-border">
        <div className="flex items-center gap-2.5">
          {currentStatus === 'ACTIVE' ? (
            <ShieldCheck className="w-5 h-5 text-heritage-success shrink-0" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-heritage-danger shrink-0" aria-hidden="true" />
          )}
          <h3 className="text-lg font-heading font-bold text-heritage-indigo">
            {t('antiCounterfeit.heading')}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-heritage-subtext font-sans tabular-nums">
            {t('antiCounterfeit.totalScans')}{' '}
            <strong className="text-heritage-indigo">{scanCount}</strong>
          </span>
          <Button variant="secondary" size="sm" onClick={fetchLogs} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {alertState && (
        <div
          role="status"
          className={`p-4 rounded-xl text-xs font-sans font-medium flex items-center gap-3 border ${
            alertState.severity === 'danger'
              ? 'bg-heritage-dangerTint text-heritage-danger border-heritage-dangerBorder'
              : alertState.severity === 'warning'
                ? 'bg-heritage-bronze/10 text-heritage-inkDark border-heritage-bronze/40'
                : 'bg-heritage-success/10 text-heritage-success border-heritage-success/30'
          }`}
        >
          {alertState.severity === 'danger' ? (
            <ShieldAlert className="w-5 h-5 shrink-0 text-heritage-danger" aria-hidden="true" />
          ) : alertState.severity === 'warning' ? (
            <AlertTriangle className="w-5 h-5 shrink-0 text-heritage-bronze" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-heritage-success" aria-hidden="true" />
          )}
          <span>{alertState.message}</span>
        </div>
      )}

      <div className="p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border space-y-3">
        <span className="text-xs font-bold text-heritage-inkDark flex items-center gap-1.5">
          <FlaskConical className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
          <span>{t('antiCounterfeit.testTitle')}</span>
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="heritage"
            size="sm"
            disabled={simulating}
            onClick={handleRealGpsScan}
            className="text-xs gap-1.5"
          >
            <Crosshair className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
            <span>{t('antiCounterfeit.realGpsBtn')}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            disabled={simulating}
            onClick={() =>
              handleScan('Làng Bát Tràng (Hà Nội)', 20.9781, 105.9125, 'VN', 'GPS_HIGH_ACCURACY', 15)
            }
            className="text-xs gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5 text-heritage-success" aria-hidden="true" />
            <span>{t('antiCounterfeit.case1Btn')}</span>
          </Button>

          <Button
            variant="danger"
            size="sm"
            disabled={simulating}
            onClick={() =>
              handleScan('TP. Hồ Chí Minh (Cách 1.150 km)', 10.8231, 106.6297, 'VN', 'GPS_HIGH_ACCURACY', 20)
            }
            className="text-xs gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
            <span>{t('antiCounterfeit.case2Btn')}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            disabled={simulating}
            onClick={() =>
              handleScan('Trạm BTS 4G Viettel (Đà Nẵng)', 16.0544, 108.2022, 'VN', 'GEOIP_LOW_ACCURACY', 50000)
            }
            className="text-xs gap-1.5 text-heritage-bronze border-heritage-bronze/40 bg-heritage-bronze/10 hover:bg-heritage-bronze/20"
          >
            <Wifi className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
            <span>{t('antiCounterfeit.case3Btn')}</span>
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-semibold text-heritage-subtext block">
          {t('antiCounterfeit.logsHeading')}
        </span>

        {logsError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs text-heritage-danger"
          >
            {logsError}
          </div>
        )}

        {logs.length === 0 && !logsError ? (
          <div className="p-4 rounded-xl bg-heritage-paperWarm border border-heritage-border text-xs text-heritage-subtext">
            {t('antiCounterfeit.logsEmpty')}
          </div>
        ) : (
          <div className="divide-y divide-heritage-border max-h-56 overflow-y-auto pr-1 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      log.isAnomaly ? 'text-heritage-danger' : 'text-heritage-success'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="font-semibold text-heritage-inkDark block">
                      {log.city || 'Việt Nam'} ({log.country || 'VN'})
                    </span>
                    <div className="text-heritage-subtext text-xs flex flex-wrap items-center gap-2">
                      <span>
                        {t('antiCounterfeit.accuracyLabel')}{' '}
                        <strong className="font-mono text-[11px]">
                          {log.accuracyLevel || 'GPS_HIGH_ACCURACY'}
                        </strong>
                      </span>
                      {log.accuracyMeters && (
                        <span className="font-mono text-[11px] tabular-nums">
                          (±{Math.round(log.accuracyMeters)}m)
                        </span>
                      )}
                    </div>
                    {log.warningNote && (
                      <span className="text-xs text-heritage-bronze font-semibold flex items-center gap-1 mt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{log.warningNote}</span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                      log.isAnomaly
                        ? 'bg-heritage-dangerTint text-heritage-danger'
                        : log.warningNote
                          ? 'bg-heritage-bronze/15 text-heritage-bronze'
                          : 'bg-heritage-success/15 text-heritage-success'
                    }`}
                  >
                    {log.isAnomaly
                      ? t('antiCounterfeit.statusBlocked')
                      : log.warningNote
                        ? t('antiCounterfeit.statusWarn')
                        : t('antiCounterfeit.statusValid')}
                  </span>
                  <span className="text-[11px] text-heritage-subtext block mt-0.5 font-mono tabular-nums">
                    {new Date(log.scannedAt).toLocaleTimeString(locale)}{' '}
                    {new Date(log.scannedAt).toLocaleDateString(locale)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
