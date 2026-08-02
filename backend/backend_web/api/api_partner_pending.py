from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from core.db import db_partners, db_security
from core.security import verify_super_admin


router = APIRouter()


class RejectPartnerPayload(BaseModel):
    reason: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Razón administrativa para rechazar la solicitud",
    )

#Endpoint: Obtiene la lista de partners pendientes
@router.get("/api/v1/admin/partners/pending")
def get_pending_partners(
    payload: dict = Depends(verify_super_admin),
):

    try:
        response = (
            db_partners
            .table("partner_profiles")
            .select(
                "user_id, commercial_name, business_category, "
                "logo_url, partner_tier, approval_status, "
                "created_at, updated_at"
            )
            .eq("approval_status", "pending")
            .order("created_at", desc=False)
            .execute()
        )

        partners = response.data or []

        return {
            "partners": partners,
            "total": len(partners),
            "status": "success",
        }

    except Exception as error:
        print(f"[ERROR FETCH PENDING PARTNERS] {error}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al obtener las solicitudes pendientes.",
        ) from error

#Endpoint: Obtiene un partner pendiente específico
@router.get("/api/v1/admin/partners/pending/{partner_id}")
def get_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin),
):
    try:
        response = (
            db_partners
            .table("partner_profiles")
            .select(
                "user_id, commercial_name, business_category, "
                "logo_url, partner_tier, approval_status, "
                "created_at, updated_at"
            )
            .eq("user_id", str(partner_id))
            .eq("approval_status", "pending")
            .limit(1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "El partner no existe o la solicitud "
                    "ya fue procesada."
                ),
            )

        return {
            "partner": response.data[0],
            "status": "success",
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"[ERROR FETCH PENDING PARTNER] {error}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al consultar la solicitud.",
        ) from error

#Endpoint: Aprueba un partner pendiente
@router.patch("/api/v1/admin/partners/{partner_id}/approve")
def approve_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin),
):
    try:
        response = (
            db_partners
            .table("partner_profiles")
            .update({
                "approval_status": "approved",
                "updated_at": datetime.now(timezone.utc).isoformat(),
            })
            .eq("user_id", str(partner_id))
            .eq("approval_status", "pending")
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No existe una solicitud pendiente para ese partner "
                    "o ya fue procesada."
                ),
            )

        return {
            "message": "Partner aprobado correctamente.",
            "partner": response.data[0],
            "status": "success",
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"[ERROR APPROVE PENDING PARTNER] {error}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al aprobar al partner.",
        ) from error

#Endpoint: Rechaza un partner pendiente
@router.post("/api/v1/admin/partners/{partner_id}/reject")
def reject_pending_partner(
    partner_id: UUID,
    body: RejectPartnerPayload,
    payload: dict = Depends(verify_super_admin),
):
    admin_id = payload.get("sub")
    reason = body.reason.strip()
    partner_id_str = str(partner_id)

    try:
        previous_response = (
            db_partners
            .table("partner_profiles")
            .select(
                "user_id, commercial_name, approval_status, updated_at"
            )
            .eq("user_id", partner_id_str)
            .eq("approval_status", "pending")
            .limit(1)
            .execute()
        )

        if not previous_response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No existe una solicitud pendiente para ese partner "
                    "o ya fue procesada."
                ),
            )

        previous_partner = previous_response.data[0]
        update_response = (
            db_partners
            .table("partner_profiles")
            .update({
                "approval_status": "rejected",
                "updated_at": datetime.now(timezone.utc).isoformat(),
            })
            .eq("user_id", partner_id_str)
            .eq("approval_status", "pending")
            .execute()
        )

        if not update_response.data:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="La solicitud fue procesada por otro administrador.",
            )

        rejected_partner = update_response.data[0]

        try:
            audit_response = (
                db_security
                .table("super_admin_audit_logs")
                .insert({
                    "admin_id": admin_id,
                    "target_table": "partner_profiles",
                    "target_record_id": partner_id_str,
                    "action_type": "REJECT_PARTNER",
                    "previous_state": {
                        "approval_status": previous_partner.get(
                            "approval_status"
                        )
                    },
                    "new_state": {
                        "approval_status": "rejected",
                        "reason": reason,
                    },
                })
                .execute()
            )

            if not audit_response.data:
                raise RuntimeError(
                    "No se generó el registro de auditoría."
                )

        except Exception as audit_error:
            print(f"[ERROR REJECT AUDIT] {audit_error}")
            try:
                (
                    db_partners
                    .table("partner_profiles")
                    .update({
                        "approval_status": "pending",
                        "updated_at": datetime.now(
                            timezone.utc
                        ).isoformat(),
                    })
                    .eq("user_id", partner_id_str)
                    .eq("approval_status", "rejected")
                    .execute()
                )

            except Exception as rollback_error:
                print(
                    "[ERROR CRITICAL REJECT ROLLBACK] "
                    f"{rollback_error}"
                )

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=(
                    "No se completó el rechazo porque falló "
                    "el registro de auditoría."
                ),
            ) from audit_error

        return {
            "message": "Partner rechazado correctamente.",
            "partner": rejected_partner,
            "audit_log": audit_response.data[0],
            "status": "success",
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"[ERROR REJECT PENDING PARTNER] {error}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al rechazar al partner.",
        ) from error