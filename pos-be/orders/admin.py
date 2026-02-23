from django.contrib import admin
from .models import Order, OrderItem, OrderSession

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'dining_number', 'status', 'total_price', 'created_at', 'store')
    list_filter = ('status', 'dining_type', 'store', 'created_at')
    search_fields = ('dining_number', 'notes')

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'product_name', 'quantity', 'price')

@admin.register(OrderSession)
class OrderSessionAdmin(admin.ModelAdmin):
    list_display = ('token', 'store', 'is_claimed', 'created_at')
