from django.urls import path
from .views import (
    api_create_order, 
    api_update_order, 
    api_get_orders, 
    api_delete_order, 
    generate_order_token, 
    validate_order_token, 
    get_order_history,
    SaleSummaryView
)

urlpatterns = [
    path('', api_get_orders, name='api_get_orders'),
    path('add/', api_create_order, name='api_create_order'),
    path('update/', api_update_order, name='api_update_order'),
    path('delete/<str:order_id>/', api_delete_order, name='api_delete_order'),
    path('history/', get_order_history, name='order-history'),
    path('generate-session/', generate_order_token, name='generate_order_token'),
    path('validate-token/', validate_order_token, name='validate_order_token'),
    path('summary/', SaleSummaryView.as_view(), name='sales-summary'),

]
