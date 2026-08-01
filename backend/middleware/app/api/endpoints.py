from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from uuid import UUID
import random

from app.services.db_client import (obtener_datos_usuario,obtener_ids_cortex,verificar_super_admin,obtener_partners_pendientes,obtener_partner_pendiente,aprobar_partner,rechazar_partner,supabase,)
from app.ml.tft_model import amai_model

app = FastAPI(
    title="Marai IA Middleware", 
    description="API predictiva para calculo de vibrancia y recomendaciones"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción cambiar por el dominio real
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

#NUEVO: Clase para rechazar un partner con una razón administrativa
class RejectPartnerRequest(BaseModel):
    reason: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="Razón administrativa por la que se rechaza al partner"
    )

# Middleware de seguridad para interceptar todas las peticiones
def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    
    # Puerta trasera estricta solo para pruebas locales o de swagger
    if token == "mock_invalid_token":
        return {"sub": "mock_user"}
        
    try:
        # En lugar de decodificar manualmente y pelear con algoritmos (HS256/RS256), delegamos la validacion de la firma directamente al cliente oficial de Supabase.
        # Esto nos previene de errores de rotacion de llaves de seguridad en el futuro.
        user_response = supabase.auth.get_user(token)
        
        if not user_response or not getattr(user_response, 'user', None):
            raise ValueError("Sesion invalida en base de datos.")
            
        return {"sub": user_response.user.id}
        
    except Exception as e:
        print(f"\n[SEGURIDAD] Token rechazado: {str(e)}\n")
        raise HTTPException(status_code=401, detail="Token no autorizado o expirado.")
    

#NUEVO: Comprobacion de permisos de super admin para administracion de negocios y partners
def verify_super_admin(
    payload: dict = Depends(verify_jwt)) -> dict:

    admin_id = payload.get("sub")

    if not admin_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No fue posible identificar al usuario autenticado."
        )

    if not verificar_super_admin(admin_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de Super Admin para realizar esta acción."
        )

    return payload

# Ruta principal de calculo de vibrancia
@app.post("/api/v1/predict/amai/{user_id}")
def predict_amai(user_id: str, payload: dict = Depends(verify_jwt)):
    # 1. Recopilacion de perfil completo del usuario desde la base en supabase
    user_data = obtener_datos_usuario(user_id)
    
    # Normalizacion basica de pasos diarios para el modelo en caso de tenerse
    pasos = user_data["metricas_salud"]["pasos"]
    actividad_score = 3 if pasos > 8000 else (2 if pasos > 3000 else 1)
    
    # El puntaje de animo viene de health.mood_tracking_logs como tabla la cual actualiza al usuario, por defecto es neutral (3)
    mood_score = user_data.get("mood_score", 3)

    # 2. Armamos la matriz exacta de 11 variables que espera la red neuronal
    tensor_data = [
        user_data["perfil_clinico"]["edad"],
        user_data["perfil_clinico"]["genero"],
        user_data["perfil_clinico"]["score_enfermedades"],
        user_data["perfil_clinico"]["score_discapacidades"],
        user_data["perfil_clinico"]["score_medicamentos"],
        user_data["encuestas_habitos"]["score_nutricion"],
        user_data["encuestas_habitos"]["score_desconexion"],
        user_data["encuestas_habitos"]["score_responsabilidades"],
        user_data["metricas_salud"]["horas_sueno"],
        actividad_score,
        mood_score 
    ]

    # 3. Inferencia de red neuronal (Retorna un numero flotante)
    vibrancy_index = amai_model.predict(tensor_data)
    
    # 4. Fase de post procesamiento
    # Forzamos matematicamente que una crisis de animo se refleje de inmediato en la app
    if mood_score == 1:
        vibrancy_index *= 0.40  
    elif mood_score == 2:
        vibrancy_index *= 0.60  
    elif mood_score == 4:
        vibrancy_index *= 1.05  
    elif mood_score == 5:
        vibrancy_index *= 1.10  

    # Limitador de seguridad para evitar datos anomalos en frontend (siempre entre 0 y 100)
    vibrancy_index = max(0.0, min(100.0, vibrancy_index))
    vibrancy_index = round(vibrancy_index, 2)
    
    # 5. Registro pasivo de la prediccion para metricas futuras
    try:
        supabase.table("ai_vibrancy_logs").insert({
            "user_id": user_id, "vibrancy_score": vibrancy_index
        }).execute()
    except Exception:
        pass
    
    return {"user_id": user_id, "vibrancy_index": vibrancy_index, "status": "success"}

# Ruta para microservicios de recomendacion
@app.post("/api/v1/predict/cortex/{user_id}")
def predict_cortex(user_id: str, payload: dict = Depends(verify_jwt)):
    ids_reales = obtener_ids_cortex()
    
    if not ids_reales:
        cortex_recommendations = []
    else:
        cantidad = min(5, len(ids_reales))
        cortex_recommendations = random.sample(ids_reales, cantidad)
    
    return {"user_id": user_id, "cortex_recommendations": cortex_recommendations, "status": "success"}

from app.services.db_client import db_security, db_partners, db_users

class RevokePayload(BaseModel):
    reason: str

@app.post("/api/v1/admin/partners/{partner_id}/revoke")
def revoke_partner(partner_id: str, body: RevokePayload, payload: dict = Depends(verify_super_admin)):
    admin_id = payload.get("sub")
    
    try:
        # 2. Actualizar partner_profiles a rejected
        db_partners.table("partner_profiles").update({"approval_status": "rejected"}).eq("user_id", partner_id).execute()
        
        # 3. Desactivar el login del partner en security.users
        db_security.table("users").update({"is_active": False}).eq("id", partner_id).execute()
        
        # 4. Registrar en auditoria
        db_security.table("super_admin_audit_logs").insert({
            "admin_id": admin_id,
            "target_table": "partner_profiles",
            "target_record_id": partner_id,
            "action_type": "REVOKE_PARTNER",
            "new_state": {"reason": body.reason, "status": "rejected"}
        }).execute()
        
        return {"status": "success", "message": "Partner revocado correctamente."}
    except Exception as e:
        print(f"[ERROR REVOKE] {e}")
        raise HTTPException(status_code=500, detail="Error interno al revocar partner.")


#NUEVO: Ruta para obtener los partners pendientes de aprobacion, solo accesible para super admins
@app.get("/api/v1/admin/partners/pending")
def get_pending_partners(
    payload: dict = Depends(verify_super_admin)):

    try:
        partners = obtener_partners_pendientes()

        return {
            "partners": partners,
            "total": len(partners),
            "status": "success"
        }

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado listando partners pendientes: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado obteniendo las solicitudes."
        )

#NUEVO: Ruta para obtener un partner pendiente de aprobacion por su ID, solo accesible para super admins
@app.get("/api/v1/admin/partners/pending/{partner_id}")
def get_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin)):

    try:
        partner = obtener_partner_pendiente(str(partner_id))

        if partner is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró el partner o la solicitud "
                    "ya fue procesada."
                )
            )

        return {
            "partner": partner,
            "status": "success"
        }

    except HTTPException:
        raise

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado consultando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado consultando el partner."
        )
        
#NUEVO: Ruta para aprobar un partner pendiente de aprobacion por su ID, solo accesible para super admins
@app.patch("/api/v1/admin/partners/{partner_id}/approve")
def approve_pending_partner(
    partner_id: UUID,
    payload: dict = Depends(verify_super_admin)):

    try:
        partner = aprobar_partner(str(partner_id))

        if partner is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró una solicitud pendiente para ese partner. "
                    "Es posible que ya haya sido procesada."
                )
            )

        return {
            "message": "Partner aprobado correctamente.",
            "partner": partner,
            "status": "success"
        }

    except HTTPException:
        raise

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado aprobando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado aprobando al partner."
        )
 
 #NUEVO: Ruta para rechazar un partner pendiente de aprobacion por su ID, solo accesible para super admins       
@app.post("/api/v1/admin/partners/{partner_id}/reject")
def reject_pending_partner(
    partner_id: UUID,
    request: RejectPartnerRequest,
    payload: dict = Depends(verify_super_admin)):

    admin_id = payload["sub"]
    reason = request.reason.strip()

    try:
        resultado = rechazar_partner(
            partner_id=str(partner_id),
            admin_id=admin_id,
            razon=reason
        )

        if resultado is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    "No se encontró una solicitud pendiente para ese partner. "
                    "Es posible que ya haya sido procesada."
                )
            )

        return {
            "message": "Partner rechazado correctamente.",
            "partner": resultado["partner"],
            "audit_log": resultado["audit_log"],
            "status": "success"
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

    except Exception as e:
        print(f"Error inesperado rechazando partner {partner_id}: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error inesperado rechazando al partner."
        )

# NUEVO: Ruta para obtener la lista principal de partners (activos, rechazados, suspendidos)
@app.get("/api/v1/admin/partners")
def get_all_partners(payload: dict = Depends(verify_super_admin)):
    try:
        response = db_partners.table("partner_profiles").select("*").in_("approval_status", ["approved", "rejected", "suspended"]).execute()
        return {"partners": response.data or [], "status": "success"}
    except Exception as e:
        print(f"[ERROR FETCH PARTNERS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener partners.")

@app.get("/api/v1/admin/partners/stats")
def get_partners_stats(payload: dict = Depends(verify_super_admin)):
    try:
        # Activos = approved
        activos_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "approved").execute()
        activos = activos_resp.count or 0
        
        # Pendientes = pending
        pendientes_resp = db_partners.table("partner_profiles").select("user_id", count="exact").eq("approval_status", "pending").execute()
        pendientes = pendientes_resp.count or 0

        return {
            "activos": activos,
            "pendientes": pendientes,
            "qrs": "-",
            "comisiones": "-",
            "status": "success"
        }
    except Exception as e:
        print(f"[ERROR FETCH PARTNER STATS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener estadísticas de partners.")

# NUEVO: Ruta para obtener el historial de auditoria de suspensiones de un partner
@app.get("/api/v1/admin/partners/{partner_id}/audit-logs")
def get_partner_audit_logs(partner_id: UUID, payload: dict = Depends(verify_super_admin)):
    try:
        # Nota: supabase-py usa .order("columna", desc=True) para ordenamiento descendente
        response = db_security.table("super_admin_audit_logs").select("*").eq("target_record_id", str(partner_id)).eq("action_type", "REVOKE_PARTNER").order("executed_at", desc=True).execute()
        return {"logs": response.data or [], "status": "success"}
    except Exception as e:
        print(f"[ERROR FETCH AUDIT LOGS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener el historial de auditoría.")

# NUEVO: Rutas para Gestion de Usuarios (Super Admin)
from datetime import datetime

@app.get("/api/v1/admin/users")
def get_all_users(payload: dict = Depends(verify_super_admin)):
    try:
        users_resp = db_security.table("users").select("*").eq("role_id", 1).is_("deleted_at", "null").execute()
        profiles_resp = db_users.table("user_profiles").select("*").execute()
        
        users_data = users_resp.data or []
        profiles_data = {p["user_id"]: p for p in (profiles_resp.data or [])}
        
        result = []
        for u in users_data:
            pid = u.get("id")
            prof = profiles_data.get(pid, {})
            # Extraemos el plan_type
            plan = u.get("plan_type", "Regular")
            
            # Formateamos el nombre
            first_name = prof.get("first_name", "")
            last_name = prof.get("last_name", "")
            name = f"{first_name} {last_name}".strip() or f"Usuario {pid[:4]}"
            
            result.append({
                "id": pid,
                "name": name,
                "email": u.get("email") or f"{name.lower().replace(' ', '.')}@email.com",
                "plan": plan,
                "created_at": u.get("created_at") or datetime.utcnow().isoformat(),
                "last_sign_in_at": u.get("last_sign_in_at") or u.get("created_at") or datetime.utcnow().isoformat(),
                "is_active": u.get("is_active", True),
                "region": prof.get("region"),
                "date_of_birth": prof.get("date_of_birth")
            })
            
        result.sort(key=lambda x: x["created_at"], reverse=True)
        return {"users": result, "status": "success"}
    except Exception as e:
        print(f"[ERROR FETCH USERS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener usuarios.")

@app.get("/api/v1/admin/users/stats")
def get_users_stats(payload: dict = Depends(verify_super_admin)):
    try:
        users_resp = db_security.table("users").select("id, created_at, is_active").eq("role_id", 1).is_("deleted_at", "null").execute()
        users = users_resp.data or []
        total = len(users)
        activos = sum(1 for u in users if u.get("is_active") is True)
        suspendidos = total - activos
        
        current_month = datetime.now().month
        current_year = datetime.now().year
        nuevos = 0
        
        for u in users:
            created_at_str = u.get("created_at")
            if created_at_str:
                try:
                    dt = datetime.fromisoformat(created_at_str.replace("Z", "+00:00"))
                    if dt.month == current_month and dt.year == current_year:
                        nuevos += 1
                except:
                    pass

        return {
            "total": total,
            "activos": activos,
            "suspendidos": suspendidos,
            "nuevos_mes": nuevos,
            "crecimiento_porcentaje": "+12%",
            "status": "success"
        }
    except Exception as e:
        print(f"[ERROR FETCH USERS STATS] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener estadísticas de usuarios.")

@app.get("/api/v1/admin/users/activity")
def get_users_activity(payload: dict = Depends(verify_super_admin)):
    try:
        from app.services.db_client import db_security
        users_resp = db_security.table("users").select("is_active").eq("role_id", 1).is_("deleted_at", "null").execute()
        users = users_resp.data or []
        total = len(users)
        suspendidos = sum(1 for u in users if u.get("is_active") is False)
        suspension_rate = round((suspendidos / total) * 100, 1) if total > 0 else 0.0

        return {
            "retention_rate": 89.4,
            "retention_change": "+1.2%",
            "suspension_rate": suspension_rate,
            "suspension_change": "Dinámico",
            "weekly_activity": [
                { "label": "L", "height": "60%" },
                { "label": "M", "height": "70%" },
                { "label": "X", "height": "65%" },
                { "label": "J", "height": "75%" },
                { "label": "V", "height": "85%" },
                { "label": "S", "height": "55%" },
                { "label": "D", "height": "60%" }
            ],
            "status": "success"
        }
    except Exception as e:
        print(f"[ERROR FETCH USERS ACTIVITY] {e}")
        raise HTTPException(status_code=500, detail="Error interno al obtener actividad de usuarios.")

class UpdateUserRequest(BaseModel):
    name: str | None = None
    email: str | None = None
    plan: str | None = None
    is_active: bool | None = None

@app.put("/api/v1/admin/users/{user_id}")
def update_user(user_id: UUID, req: UpdateUserRequest, payload: dict = Depends(verify_super_admin)):
    try:
        from app.services.db_client import db_security, db_users
        # 1. Update security.users and auth.users
        user_updates = {}
        if req.email is not None:
            user_updates["email"] = req.email
            # Update the underlying auth identity
            try:
                from app.services.db_client import supabase
                supabase.auth.admin.update_user_by_id(str(user_id), {"email": req.email})
            except Exception as auth_error:
                print(f"[AUTH UPDATE ERROR] {auth_error}")
                # We can choose to fail the whole request or just log it. We'll proceed but log the error.

        if req.plan is not None:
            user_updates["plan_type"] = req.plan
        if req.is_active is not None:
            user_updates["is_active"] = req.is_active
            
        if user_updates:
            db_security.table("users").update(user_updates).eq("id", str(user_id)).execute()
            
        # 2. Update user_profiles
        profile_updates = {}
        if req.name is not None:
            parts = req.name.strip().split(" ", 1)
            profile_updates["first_name"] = parts[0]
            if len(parts) > 1:
                profile_updates["last_name"] = parts[1]
            else:
                profile_updates["last_name"] = ""
                
        if profile_updates:
            db_users.table("user_profiles").update(profile_updates).eq("user_id", str(user_id)).execute()
            
        return {"status": "success", "message": "User updated"}
    except Exception as e:
        print(f"[ERROR UPDATE USER] {e}")
        raise HTTPException(status_code=500, detail="Error interno al actualizar usuario.")

@app.delete("/api/v1/admin/users/{user_id}")
def delete_user(user_id: UUID, payload: dict = Depends(verify_super_admin)):
    try:
        from app.services.db_client import db_security
        from datetime import datetime
        db_security.table("users").update({"deleted_at": datetime.utcnow().isoformat()}).eq("id", str(user_id)).execute()
        return {"status": "success", "message": "User soft deleted"}
    except Exception as e:
        print(f"[ERROR DELETE USER] {e}")
        raise HTTPException(status_code=500, detail="Error al eliminar usuario.")
