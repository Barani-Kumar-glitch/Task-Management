from rest_framework import permissions

class IsAdminRole(permissions.BasePermission):
    """
    Allows access only to users with role_type == 'ADMIN' or is_superuser.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.role_type == 'ADMIN' or request.user.is_superuser)
        )

class IsEmployeeRole(permissions.BasePermission):
    """
    Allows access only to users with role_type == 'EMPLOYEE'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role_type == 'EMPLOYEE'
        )

class IsClientRole(permissions.BasePermission):
    """
    Allows access only to users with role_type == 'CLIENT'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role_type == 'CLIENT'
        )

class IsAdminOrEmployeeRole(permissions.BasePermission):
    """
    Allows access to ADMIN or EMPLOYEE users.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.role_type in ['ADMIN', 'EMPLOYEE'] or request.user.is_superuser)
        )
