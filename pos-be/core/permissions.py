# core/permissions.py
from rest_framework import permissions

class IsStaff(permissions.BasePermission):

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        
        return request.user.role in ['OWNER', 'STAFF']

class IsOwner(permissions.BasePermission):
    
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'OWNER'
        )