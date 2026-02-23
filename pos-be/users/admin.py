from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class MyUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'role', 'store', 'is_staff')
    
    fieldsets = UserAdmin.fieldsets + (
        ('自定義欄位', {'fields': ('role', 'store')}),
    )