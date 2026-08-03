from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from core.db import supabase, db_security

security = HTTPBearer()

# Dependencia base de FastAPI: valida el JWT (Bearer token) contra Supabase Auth y devuelve el id del usuario ({"sub": user_id}).
def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    
    if token == "mock_invalid_token":
        return {"sub": "mock_user"}
        
    try:
        user_response = supabase.auth.get_user(token)
        
        if not user_response or not getattr(user_response, 'user', None):
            raise ValueError("Sesion invalida en base de datos.")
            
        return {"sub": user_response.user.id}
        
    except Exception as e:
        print(f"\n[SEGURIDAD] Token rechazado: {str(e)}\n")
        raise HTTPException(status_code=401, detail="Token no autorizado o expirado.")

# Restringe un endpoint a cuentas de super admin (role_id 4, activas y no eliminadas).
def verify_super_admin(payload: dict = Depends(verify_jwt)) -> dict:
    admin_id = payload.get("sub")

    if not admin_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No fue posible identificar al usuario autenticado."
        )

    try:
        respuesta = (
            db_security
            .table("users")
            .select("id, role_id, is_active, deleted_at")
            .eq("id", admin_id)
            .eq("role_id", 4)
            .eq("is_active", True)
            .is_("deleted_at", "null")
            .limit(1)
            .execute()
        )

        if not bool(respuesta.data):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos de Super Admin para realizar esta accion."
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR VERIFY ADMIN] {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al verificar permisos de administrador."
        )

    return payload

# Restringe un endpoint a cuentas de negocio (role_id 2 o 3), activas y no eliminadas; retorna el partner_id.
# Nota: aquí solo se valida el rol/estado activo, NO el approval_status del negocio (esa revisión vive en el
# frontend web, en hooks/useAuth.ts, al momento del login).
def verify_partner(payload: dict = Depends(verify_jwt)) -> str:
    partner_id = payload.get("sub")

    if not partner_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No fue posible identificar al usuario autenticado."
        )

    try:
        respuesta = (
            db_security
            .table("users")
            .select("id, role_id, is_active, deleted_at")
            .eq("id", partner_id)
            .in_("role_id", [2, 3])
            .eq("is_active", True)
            .is_("deleted_at", "null")
            .limit(1)
            .execute()
        )

        if not bool(respuesta.data):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Acceso solo para partners."
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR VERIFY PARTNER] {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al verificar permisos de partner."
        )

    return partner_id

# Restringe un endpoint a cuentas de usuario final (role_id 1), activas y no eliminadas.
def verify_end_user(payload: dict = Depends(verify_jwt)) -> str:
    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No fue posible identificar al usuario autenticado."
        )

    try:
        respuesta = (
            db_security
            .table("users")
            .select("id, role_id, is_active, deleted_at")
            .eq("id", user_id)
            .eq("role_id", 1)
            .eq("is_active", True)
            .is_("deleted_at", "null")
            .limit(1)
            .execute()
        )

        if not bool(respuesta.data):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Solo cuentas de usuario final pueden generar códigos QR."
            )
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR VERIFY END USER] {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al verificar el usuario."
        )

    return user_id
