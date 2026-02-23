from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import StoreSetting
from .serializers import StoreSettingSerializer,StoreSettingManagerSerializer,StoreSettingGuestSerializer
from core.permissions import IsOwner

class StoreSettingView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        
        return [IsOwner()]

    def get_object(self, store_id):
        if not store_id:
            return None
        obj= StoreSetting.objects.get_or_create(store_id=store_id)
        return obj

    def get(self, request):
        pass

    def patch(self, request):
        pass