from rest_framework import serializers
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from orders.models import OrderSession 

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user_serializer = UserMemberSerializer(self.user)
        data['user'] = user_serializer.data
        
        return data

class UserMemberSerializer(serializers.ModelSerializer):
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        min_length=8
    )
    store_name = serializers.ReadOnlyField(source='store.name')
    store_id = serializers.ReadOnlyField(source='store.id')
    sessionToken = serializers.CharField(write_only=True, required=False)
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'is_active', 
            'password', 'date_joined', 'is_staff', 
            'store_name', 'store_id',
            'last_name', 'first_name', 'phone', 'birthday', 'gender','sessionToken'
        ]
        read_only_fields = ['id', 'date_joined', 'is_staff']

    def create(self, validated_data):
        pass

    def update(self, instance, validated_data):
        pass
