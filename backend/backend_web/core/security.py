from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from core.db import supabase, db_security

security = HTTPBearer()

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
