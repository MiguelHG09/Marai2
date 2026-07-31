import React, { useEffect, useState } from 'react';
import styles from './PendingRequestsList.module.css';

import {
  partnerManagementService,
  type PendingPartner,
} from '../../../services/partnerManagementService';

export default function PendingRequestsList() {
  const [pendingRequests, setPendingRequests] = useState<PendingPartner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [processingPartnerId, setProcessingPartnerId] = useState<string | null>(
    null
  );

  const [selectedPartner, setSelectedPartner] =
    useState<PendingPartner | null>(null);

  const [rejectionReason, setRejectionReason] = useState('');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    loadPendingPartners();
  }, []);

  async function loadPendingPartners() {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const partners =
        await partnerManagementService.getPendingPartners();

      setPendingRequests(partners);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No fue posible cargar las solicitudes pendientes.';

      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleApprove(partner: PendingPartner) {
    const confirmed = window.confirm(
      `¿Deseas aprobar la solicitud de "${partner.commercial_name}"?`
    );

    if (!confirmed) {
      return;
    }

    setProcessingPartnerId(partner.user_id);
    setErrorMessage('');

    try {
      await partnerManagementService.approvePartner(partner.user_id);

      setPendingRequests((currentPartners) =>
        currentPartners.filter(
          (currentPartner) =>
            currentPartner.user_id !== partner.user_id
        )
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No fue posible aprobar al partner.';

      setErrorMessage(message);
    } finally {
      setProcessingPartnerId(null);
    }
  }

  function openRejectModal(partner: PendingPartner) {
    setSelectedPartner(partner);
    setRejectionReason('');
    setModalError('');
  }

  function closeRejectModal() {
    if (processingPartnerId) {
      return;
    }

    setSelectedPartner(null);
    setRejectionReason('');
    setModalError('');
  }

  async function handleReject() {
    if (!selectedPartner) {
      return;
    }

    const cleanReason = rejectionReason.trim();

    if (cleanReason.length < 3) {
      setModalError(
        'La razón del rechazo debe contener al menos 3 caracteres.'
      );
      return;
    }

    setProcessingPartnerId(selectedPartner.user_id);
    setModalError('');
    setErrorMessage('');

    try {
      await partnerManagementService.rejectPartner(
        selectedPartner.user_id,
        cleanReason
      );

      setPendingRequests((currentPartners) =>
        currentPartners.filter(
          (partner) =>
            partner.user_id !== selectedPartner.user_id
        )
      );

      setSelectedPartner(null);
      setRejectionReason('');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No fue posible rechazar al partner.';

      setModalError(message);
    } finally {
      setProcessingPartnerId(null);
    }
  }

  function formatDate(dateValue: string): string {
    if (!dateValue) {
      return 'Sin fecha';
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return 'Sin fecha';
    }

    return new Intl.DateTimeFormat('es-HN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }

  function formatPlan(plan: string | null | undefined): string {
    if (!plan) {
      return 'Sin plan';
    }

    return plan.charAt(0).toUpperCase() + plan.slice(1).toLowerCase();
  }

  return (
    <>
      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.title}>
            Solicitudes Pendientes de Aprobación
          </h3>

          <span className={styles.badge}>
            {pendingRequests.length}{' '}
            {pendingRequests.length === 1
              ? 'por revisar'
              : 'por revisar'}
          </span>
        </div>

        {errorMessage && (
          <div className={styles.errorMessage}>
            <span>{errorMessage}</span>

            <button
              type="button"
              className={styles.retryButton}
              onClick={loadPendingPartners}
            >
              Reintentar
            </button>
          </div>
        )}

        {isLoading ? (
          <div className={styles.stateMessage}>
            Cargando solicitudes pendientes...
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className={styles.stateMessage}>
            No hay solicitudes pendientes de aprobación.
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Negocio</th>
                  <th className={styles.th}>Rubro</th>
                  <th className={styles.th}>Plan</th>
                  <th className={styles.th}>Fecha solicitud</th>
                  <th className={styles.th}>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {pendingRequests.map((partner) => {
                  const isProcessing =
                    processingPartnerId === partner.user_id;

                  const formattedPlan = formatPlan(
                    partner.partner_tier
                  );

                  return (
                    <tr
                      key={partner.user_id}
                      className={styles.tr}
                    >
                      <td className={styles.td}>
                        <span className={styles.nameText}>
                          {partner.commercial_name}
                        </span>
                      </td>

                      <td className={styles.td}>
                        <span className={styles.categoryText}>
                          {partner.business_category ||
                            'Sin categoría'}
                        </span>
                      </td>

                      <td className={styles.td}>
                        <span
                          className={`${styles.planBadge} ${
                            formattedPlan.toLowerCase() ===
                            'premium'
                              ? styles.planBadgePremium
                              : ''
                          }`}
                        >
                          {formattedPlan}
                        </span>
                      </td>

                      <td className={styles.td}>
                        <span className={styles.dateText}>
                          {formatDate(partner.created_at)}
                        </span>
                      </td>

                      <td className={styles.td}>
                        <div className={styles.actions}>
                          <button
                            type="button"
                            className={styles.btnApprove}
                            onClick={() =>
                              handleApprove(partner)
                            }
                            disabled={isProcessing}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>

                            {isProcessing
                              ? 'Procesando...'
                              : 'Aprobar'}
                          </button>

                          <button
                            type="button"
                            className={styles.btnReject}
                            onClick={() =>
                              openRejectModal(partner)
                            }
                            disabled={isProcessing}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <line
                                x1="18"
                                y1="6"
                                x2="6"
                                y2="18"
                              />
                              <line
                                x1="6"
                                y1="6"
                                x2="18"
                                y2="18"
                              />
                            </svg>

                            Rechazar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPartner && (
        <div
          className={styles.modalOverlay}
          role="presentation"
          onMouseDown={closeRejectModal}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-partner-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h3
                  id="reject-partner-title"
                  className={styles.modalTitle}
                >
                  Rechazar solicitud
                </h3>

                <p className={styles.modalSubtitle}>
                  {selectedPartner.commercial_name}
                </p>
              </div>

              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={closeRejectModal}
                disabled={
                  processingPartnerId ===
                  selectedPartner.user_id
                }
                aria-label="Cerrar modal"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              <label
                className={styles.reasonLabel}
                htmlFor="rejection-reason"
              >
                Razón del rechazo
              </label>

              <textarea
                id="rejection-reason"
                className={styles.reasonTextarea}
                value={rejectionReason}
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  setModalError('');
                }}
                placeholder="Explica por qué se rechaza esta solicitud..."
                rows={5}
                maxLength={500}
                disabled={
                  processingPartnerId ===
                  selectedPartner.user_id
                }
              />

              <div className={styles.characterCounter}>
                {rejectionReason.length}/500
              </div>

              {modalError && (
                <div className={styles.modalError}>
                  {modalError}
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.modalCancelButton}
                onClick={closeRejectModal}
                disabled={
                  processingPartnerId ===
                  selectedPartner.user_id
                }
              >
                Volver
              </button>

              <button
                type="button"
                className={styles.modalRejectButton}
                onClick={handleReject}
                disabled={
                  processingPartnerId ===
                    selectedPartner.user_id ||
                  rejectionReason.trim().length < 3
                }
              >
                {processingPartnerId ===
                selectedPartner.user_id
                  ? 'Rechazando...'
                  : 'Confirmar rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}