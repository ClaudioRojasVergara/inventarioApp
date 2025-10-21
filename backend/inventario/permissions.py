from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """
    Permiso personalizado que solo permite acceso a usuarios administradores
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        return hasattr(request.user, 'perfil') and request.user.perfil.rol == 'ADMIN'


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permiso que permite a todos los usuarios autenticados leer,
    pero solo los administradores pueden crear, editar o eliminar
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Los métodos seguros (GET, HEAD, OPTIONS) están permitidos para todos
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Los métodos de escritura solo para administradores
        return hasattr(request.user, 'perfil') and request.user.perfil.rol == 'ADMIN'