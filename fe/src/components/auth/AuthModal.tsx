import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock, Phone, Mail, User, ShieldCheck, Landmark, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { HeritageModal } from '../ui/HeritageModal';

type RegisterRole = 'ROLE_CUSTOMER' | 'ROLE_ARTISAN' | 'ROLE_VILLAGE_ADMIN' | 'ROLE_TOUR_GUIDE';
type LicenseType = 'INTERNATIONAL' | 'DOMESTIC';

export const AuthModal: React.FC = () => {
  const { t } = useTranslation('portals');
  const { isAuthModalOpen, authModalMode, setAuthModalOpen, login, register, isLoading, error } =
    useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<RegisterRole>('ROLE_CUSTOMER');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseType, setLicenseType] = useState<LicenseType>('INTERNATIONAL');
  const [travelAgency, setTravelAgency] = useState('');
  const [spokenLanguages, setSpokenLanguages] = useState('vi,en');

  const [villageName, setVillageName] = useState('');
  const [craftType, setCraftType] = useState('');
  const [province, setProvince] = useState('');
  const [addressLine, setAddressLine] = useState('');

  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
    }
  }, [authModalMode]);

  useEffect(() => {
    if (isAuthModalOpen) {
      const timer = window.setTimeout(() => {
        firstInputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isAuthModalOpen, mode]);

  const handleClose = () => {
    setAuthModalOpen(false);
  };

  const isDirty = Boolean(
    identifier.trim() ||
      password.trim() ||
      fullName.trim() ||
      email.trim() ||
      phone.trim() ||
      villageName.trim() ||
      licenseNumber.trim()
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      await login({
        identifier: identifier.trim(),
        password: password.trim(),
      });
    } else {
      await register({
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password: password.trim(),
        fullName: fullName.trim(),
        role,
        villageName: role === 'ROLE_VILLAGE_ADMIN' ? villageName.trim() : undefined,
        craftType: role === 'ROLE_VILLAGE_ADMIN' ? craftType.trim() || undefined : undefined,
        province: role === 'ROLE_VILLAGE_ADMIN' ? province.trim() || undefined : undefined,
        addressLine: role === 'ROLE_VILLAGE_ADMIN' ? addressLine.trim() || undefined : undefined,
        licenseNumber: role === 'ROLE_TOUR_GUIDE' ? licenseNumber.trim() || undefined : undefined,
        licenseType: role === 'ROLE_TOUR_GUIDE' ? licenseType : undefined,
        travelAgency: role === 'ROLE_TOUR_GUIDE' ? travelAgency.trim() || undefined : undefined,
        spokenLanguages: role === 'ROLE_TOUR_GUIDE' ? spokenLanguages.trim() || undefined : undefined,
      });
    }
  };

  const roleOptions: Array<{ value: RegisterRole; label: string }> = [
    { value: 'ROLE_CUSTOMER', label: t('roles.CUSTOMER') },
    { value: 'ROLE_TOUR_GUIDE', label: t('roles.TOUR_GUIDE') },
    { value: 'ROLE_ARTISAN', label: t('roles.ARTISAN') },
    { value: 'ROLE_VILLAGE_ADMIN', label: t('roles.VILLAGE_ADMIN') },
  ];

  const inputClassName =
    'w-full px-3 py-2.5 text-base font-sans text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo';
  const inputWithIconClassName =
    'w-full pl-9 pr-3 py-2.5 text-base font-sans text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo';

  return (
    <HeritageModal
      isOpen={isAuthModalOpen}
      onClose={handleClose}
      title={mode === 'login' ? t('auth.modal.loginTitle') : t('auth.modal.registerTitle')}
      isDirty={isDirty}
      maxWidth="lg"
    >
      <div className="space-y-4 font-sans">
        <div className="flex border-b border-heritage-border bg-heritage-surface rounded-lg p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2.5 px-3 rounded-md text-sm font-bold text-center transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-heritage-red text-heritage-paper'
                : 'text-heritage-indigo hover:bg-heritage-surfaceElevated'
            }`}
          >
            {t('auth.tabLogin')}
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2.5 px-3 rounded-md text-sm font-bold text-center transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-heritage-red text-heritage-paper'
                : 'text-heritage-indigo hover:bg-heritage-surfaceElevated'
            }`}
          >
            {t('auth.tabRegister')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 bg-heritage-danger/10 border border-heritage-danger/30 text-heritage-danger text-sm rounded-lg flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                <strong className="font-bold">{t('auth.modal.errorPrefix')}</strong> {error}
              </span>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <span className="block text-[13px] font-bold text-heritage-inkDark mb-1.5">
                  {t('auth.roleSelectLabel')}{' '}
                  <span className="text-heritage-danger" aria-hidden="true">
                    *
                  </span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {roleOptions.map((item) => {
                    const isSelected = role === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setRole(item.value)}
                        className={`py-2 px-2 text-center rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-heritage-red bg-heritage-red/10 text-heritage-red'
                            : 'border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo hover:bg-heritage-surface'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-modal-fullname"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('auth.fullNameLabel')}{' '}
                  <span className="text-heritage-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                  <input
                    id="auth-modal-fullname"
                    ref={firstInputRef}
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('auth.fullNamePlaceholder')}
                    className={inputWithIconClassName}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-modal-phone"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('auth.phoneLabel')}{' '}
                  <span className="text-heritage-subtext font-normal">{t('auth.phoneLoginHint')}</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                  <input
                    id="auth-modal-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('auth.phonePlaceholder')}
                    className={inputWithIconClassName}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-modal-email"
                  className="block text-[13px] font-bold text-heritage-inkDark mb-1"
                >
                  {t('auth.emailLabel')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                  <input
                    id="auth-modal-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="artisan@heritage.vn"
                    className={inputWithIconClassName}
                  />
                </div>
              </div>

              {role === 'ROLE_TOUR_GUIDE' && (
                <div className="p-3.5 bg-heritage-surface border border-heritage-border rounded-lg space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-heritage-indigo">
                    <ShieldCheck className="w-4 h-4 text-heritage-celadon shrink-0" aria-hidden="true" />
                    <span>{t('auth.tourGuideFields.heading')}</span>
                  </div>
                  <div>
                    <label
                      htmlFor="auth-modal-license"
                      className="block text-xs font-bold text-heritage-inkDark mb-1"
                    >
                      {t('auth.tourGuideFields.licenseNumber')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="auth-modal-license"
                      type="text"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                      placeholder={t('auth.tourGuideFields.licensePlaceholder')}
                      className={`${inputClassName} font-mono`}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="auth-modal-license-type"
                        className="block text-xs font-bold text-heritage-inkDark mb-1"
                      >
                        {t('auth.tourGuideFields.licenseType')}
                      </label>
                      <select
                        id="auth-modal-license-type"
                        value={licenseType}
                        onChange={(e) => setLicenseType(e.target.value as LicenseType)}
                        className={inputClassName}
                      >
                        <option value="INTERNATIONAL">{t('auth.tourGuideFields.international')}</option>
                        <option value="DOMESTIC">{t('auth.tourGuideFields.domestic')}</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="auth-modal-agency"
                        className="block text-xs font-bold text-heritage-inkDark mb-1"
                      >
                        {t('auth.tourGuideFields.travelAgency')}
                      </label>
                      <input
                        id="auth-modal-agency"
                        type="text"
                        value={travelAgency}
                        onChange={(e) => setTravelAgency(e.target.value)}
                        placeholder={t('auth.tourGuideFields.travelAgencyPlaceholder')}
                        className={inputClassName}
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="auth-modal-langs"
                      className="block text-xs font-bold text-heritage-inkDark mb-1"
                    >
                      {t('auth.tourGuideFields.spokenLanguages')}
                    </label>
                    <input
                      id="auth-modal-langs"
                      type="text"
                      value={spokenLanguages}
                      onChange={(e) => setSpokenLanguages(e.target.value)}
                      placeholder={t('auth.tourGuideFields.spokenLanguagesPlaceholder')}
                      className={inputClassName}
                    />
                  </div>
                </div>
              )}

              {role === 'ROLE_VILLAGE_ADMIN' && (
                <div className="p-3.5 bg-heritage-surface border border-heritage-border rounded-lg space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-heritage-indigo">
                    <Landmark className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
                    <span>{t('auth.villageFields.heading')}</span>
                  </div>
                  <div>
                    <label
                      htmlFor="auth-modal-village"
                      className="block text-xs font-bold text-heritage-inkDark mb-1"
                    >
                      {t('auth.villageFields.villageName')}{' '}
                      <span className="text-heritage-danger" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="auth-modal-village"
                      type="text"
                      required
                      value={villageName}
                      onChange={(e) => setVillageName(e.target.value)}
                      placeholder={t('auth.villageFields.villagePlaceholder')}
                      className={inputClassName}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="auth-modal-craft"
                        className="block text-xs font-bold text-heritage-inkDark mb-1"
                      >
                        {t('auth.villageFields.craftType')}
                      </label>
                      <input
                        id="auth-modal-craft"
                        type="text"
                        value={craftType}
                        onChange={(e) => setCraftType(e.target.value)}
                        placeholder={t('auth.villageFields.craftPlaceholder')}
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-modal-province"
                        className="block text-xs font-bold text-heritage-inkDark mb-1"
                      >
                        {t('auth.villageFields.province')}
                      </label>
                      <input
                        id="auth-modal-province"
                        type="text"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        placeholder={t('auth.villageFields.provincePlaceholder')}
                        className={inputClassName}
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="auth-modal-address"
                      className="block text-xs font-bold text-heritage-inkDark mb-1"
                    >
                      {t('auth.villageFields.addressLine')}
                    </label>
                    <input
                      id="auth-modal-address"
                      type="text"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder={t('auth.villageFields.addressPlaceholder')}
                      className={inputClassName}
                    />
                  </div>
                  <p className="text-xs text-heritage-subtext italic">{t('auth.villageFields.pendingNote')}</p>
                </div>
              )}
            </>
          )}

          {mode === 'login' && (
            <div>
              <label
                htmlFor="auth-modal-identifier"
                className="block text-[13px] font-bold text-heritage-inkDark mb-1"
              >
                {t('auth.loginIdentifierLabel')}{' '}
                <span className="text-heritage-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
                <input
                  id="auth-modal-identifier"
                  ref={firstInputRef}
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t('auth.loginIdentifierPlaceholder')}
                  className={inputWithIconClassName}
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-modal-password"
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('auth.passwordLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-heritage-subtext" aria-hidden="true" />
              <input
                id="auth-modal-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
                className={inputWithIconClassName}
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-heritage-border">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-5 py-2.5 rounded-lg text-base font-semibold text-heritage-inkDark bg-heritage-surfaceElevated hover:bg-heritage-surface border border-heritage-border transition-colors cursor-pointer disabled:opacity-50"
            >
              {t('common.button.cancel')}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 rounded-lg text-base font-bold text-heritage-paper bg-heritage-red hover:bg-heritage-hoverRed transition-colors cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading && (
                <span className="w-4 h-4 border-2 border-heritage-paper border-t-transparent rounded-full animate-spin" />
              )}
              <span>{mode === 'login' ? t('auth.tabLogin') : t('common.button.save')}</span>
            </button>
          </div>
        </form>
      </div>
    </HeritageModal>
  );
};
