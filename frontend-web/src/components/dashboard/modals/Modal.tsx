import { ReactNode, useEffect } from 'react';
import { Colors } from '../../../constants/colors';
import XIcon from '../../common/icons/XIcon';
import styles from './Modal.module.css';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  headerVariant?: 'plain' | 'solid';
}

export default function Modal({ title, onClose, children, headerVariant = 'plain' }: ModalProps) {
  // Cierra con Escape, como se espera de cualquier modal.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.backdrop} style={{ backgroundColor: Colors.overlay }} onClick={onClose}>
      <div className={styles.card} style={{ backgroundColor: Colors.white }} onClick={(e) => e.stopPropagation()}>
        {headerVariant === 'solid' ? (
          <div className={styles.solidHeader} style={{ backgroundColor: Colors.plusDark }}>
            <h2 className={styles.solidTitle} style={{ color: Colors.white }}>
              {title}
            </h2>
          </div>
        ) : (
          <div className={styles.plainHeader}>
            <h2 className={styles.plainTitle} style={{ color: Colors.textDarkWarm }}>
              {title}
            </h2>
            <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Cerrar">
              <XIcon color={Colors.textMutedWarm} size={16} />
            </button>
          </div>
        )}

        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
