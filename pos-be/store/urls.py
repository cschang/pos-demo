from django.urls import path
from .views import StoreSettingView

urlpatterns = [
    path('settings/', StoreSettingView.as_view(), name='store-settings'),
]