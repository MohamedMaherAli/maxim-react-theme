import { SallaMenu } from '@salla.sa/twilight-components-react/menu';
import { SallaContacts } from '@salla.sa/twilight-components-react/contacts';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { openStoreSwitcher } from '../../lib/storeSwitchers';
import { MaximCurrencyIcon, MaximLanguageIcon } from './MaximHeaderIcons';

export interface HeaderTopnavProps {
  hidden?: boolean;
  isPagesEnabled: boolean;
  isLangBtnEnabled: boolean;
  isCurrBtnEnabled: boolean;
  isPhoneBtnEnabled: boolean;
}

export function HeaderTopnav({
  hidden = false,
  isPagesEnabled,
  isLangBtnEnabled,
  isCurrBtnEnabled,
  isPhoneBtnEnabled,
}: HeaderTopnavProps) {
  const { languageName } = useTranslation();
  const { store, currency } = useTwilight();

  const isMultilingual = !!store?.settings?.is_multilingual;
  const currenciesEnabled = !!store?.settings?.currencies_enabled;
  const currencyLabel =
    currency?.name || currency?.symbol || currency?.code || 'SAR';

  const showLang = isLangBtnEnabled && isMultilingual;
  const showCurr = isCurrBtnEnabled && currenciesEnabled;

  const openLocalization = (preferred: 'language' | 'currency') => {
    if (typeof window !== 'undefined' && window.salla?.event) {
      openStoreSwitcher(preferred);
    }
  };

  return (
    <div id='top-nav' className={`top-nav-divider${hidden ? ' hidden' : ''}`}>
      <div className='container flex justify-between items-center py-2 text-sm'>
        <div className='flex justify-start items-center'>
          {isPagesEnabled && (
            <div className='hidden md:block'>
              <SallaMenu
                source='footer'
                topnav
                className='site-header__topnav-menu'
                suppressHydrationWarning
                style={{ color: 'var(--menu-links-color-final)' }}
              />
            </div>
          )}

          {(showLang || showCurr) && (
            <div className='flex items-center'>
              {showLang && (
                <button
                  type='button'
                  className='flex items-center'
                  onClick={() => openLocalization('language')}
                >
                  <MaximLanguageIcon className='rtl:ml-2 ltr:mr-2' />
                  <span style={{ color: 'var(--menu-links-color-final)' }}>
                    {languageName}
                  </span>
                </button>
              )}

              {showLang && showCurr && (
                <span className='inline-block w-px h-4 mx-3 align-middle links-divider' />
              )}

              {showCurr && (
                <button
                  type='button'
                  className='flex items-center'
                  onClick={() => openLocalization('currency')}
                >
                  <MaximCurrencyIcon className='rtl:ml-2 ltr:mr-2' />
                  <span style={{ color: 'var(--menu-links-color-final)' }}>
                    {currencyLabel}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {isPhoneBtnEnabled && (
          <>
            <div className='hidden md:block'>
              <SallaContacts
                data-testid='store-header-contacts'
                contacts={store?.contacts}
                contactsTitle='N/A'
                isHeader
              />
            </div>

            <div className='block md:hidden'>
              <SallaContacts contacts={store?.contacts} contactsTitle='N/A' />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
