from django.urls import path
from .views import api_add_product, api_get_products, api_delete_product, api_update_product, api_sync_from_uploads
from .views_category import api_add_category, api_get_categories, api_update_category, api_delete_category, test_speed

from .views_common import get_common_data, get_version
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    # 產品 API
    path('products/', api_get_products, name='api_get_products'),
    path('products/delete/<str:p_id>/',
         api_delete_product, name='api_delete_product'),
    path('products/add/', api_add_product, name='api_add_product'),
    path('products/update/<str:p_id>/',
         api_update_product, name='api_update_product'),
    path('products/sync-storage/', api_sync_from_uploads, name='sync_storage'),
    # 類別 API
    path('categories/', api_get_categories, name='api_get_categories'),
    path('categories/add', api_add_category, name='add_category'),
    path('categories/update/<str:cat_id>/', api_update_category),
    path('categories/delete/<str:cat_id>/', api_delete_category),
    path('categories/speed', test_speed, name='test_speed'),
    # 通用 API
    path('commons', get_common_data, name='get_common_data'),
    path('systemversion', get_version, name='system-version'),
    # TOKEN
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

]
