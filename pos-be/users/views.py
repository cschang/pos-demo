from rest_framework import viewsets, permissions
from .models import User
from .serializers import UserMemberSerializer
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import MyTokenObtainPairSerializer,UserMemberSerializer
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework import viewsets, permissions
from rest_framework.authentication import SessionAuthentication

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class MemberViewSet(viewsets.ModelViewSet):
    serializer_class = UserMemberSerializer
    
    authentication_classes = [JWTAuthentication, SessionAuthentication]

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        pass

    def perform_create(self, serializer):
        serializer.save()

class UserMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserMemberSerializer(request.user)
        return Response(serializer.data)
    
@csrf_exempt
def api_check_auth(request):
    pass