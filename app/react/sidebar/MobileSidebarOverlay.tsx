import styles from './Sidebar.module.css';

/** Dimmed layer behind the mobile navigation drawer; tapping it closes the drawer. */
export function MobileSidebarOverlay({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className={styles.overlay}
      aria-label="Close navigation"
      tabIndex={-1}
      onClick={onClose}
      data-cy="mobile-drawer-overlay"
    />
  );
}
