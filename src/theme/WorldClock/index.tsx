import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import clsx from 'clsx';
import {usePluginData} from '@docusaurus/useGlobalData';
import type {PluginOptions} from 'docusaurus-plugin-world-clock';
import ClockPanel from './ClockPanel';
import {GlobeIcon} from './Icons';
import {usePersistentClocks} from './usePersistentClocks';
import styles from './styles.module.css';

const PLUGIN_NAME = 'docusaurus-plugin-world-clock';

export type Props = {
  /** Set by the navbar when rendered inside the mobile sidebar. */
  mobile?: boolean;
  /** Navbar position; the popup opens toward the page's center. */
  position?: 'left' | 'right';
  /** Plugin instance id, if the plugin is registered more than once. */
  pluginId?: string;
  className?: string;
};

export default function WorldClock({
  mobile = false,
  position = 'right',
  pluginId,
  className,
}: Props) {
  const options = usePluginData(PLUGIN_NAME, pluginId) as PluginOptions;
  const api = usePersistentClocks({
    defaults: options.clocks,
    defaultHour12: options.hour12,
    storageKey: options.storageKey,
    allowUserEdits: options.allowUserEdits,
  });

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement & HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  // Escape and outside clicks close the desktop popover.
  useEffect(() => {
    if (!open || mobile) return undefined;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, mobile, close]);

  const panel = open && (
    <div
      ref={panelRef}
      id={panelId}
      role="dialog"
      aria-label={options.title}
      tabIndex={-1}
      className={clsx(
        styles.panel,
        mobile ? styles.panelMobile : styles.popover,
        !mobile && (position === 'left' ? styles.alignLeft : styles.alignRight),
      )}>
      <ClockPanel
        title={options.title}
        api={api}
        showLocal={options.showLocal}
        allowUserEdits={options.allowUserEdits}
      />
    </div>
  );

  if (mobile) {
    return (
      <li ref={rootRef} className={clsx('menu__list-item', className)}>
        <button
          ref={buttonRef}
          type="button"
          className={clsx('menu__link', styles.mobileToggle)}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}>
          <GlobeIcon size={18} />
          <span>{options.title}</span>
        </button>
        {panel}
      </li>
    );
  }

  return (
    <div ref={rootRef} className={clsx('navbar__item', styles.root, className)}>
      <button
        ref={buttonRef}
        type="button"
        className={clsx(styles.trigger, open && styles.triggerOpen)}
        aria-label={options.title}
        title={options.title}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}>
        <GlobeIcon size={20} />
      </button>
      {panel}
    </div>
  );
}
