import uuid
import io
from PIL import Image
from django.views.decorators.csrf import csrf_exempt
from .models import Product, Category
from orders.models import OrderSession
from django.views.decorators.http import require_http_methods
from django.conf import settings
from rest_framework.decorators import api_view, authentication_classes,permission_classes
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.authentication import SessionAuthentication
from core.permissions import IsOwner
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

@api_view(['POST'])
@csrf_exempt
@permission_classes([IsOwner])
def api_add_product(request):
    pass


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
@authentication_classes([JWTAuthentication, SessionAuthentication])
def api_get_products(request):
    
    sid = getattr(request, 'store_id', None)

    products = Product.objects.filter(store_id=sid, is_active=True)

    products = Product.objects.select_related('category').filter(store_id=sid)

    data = []
    for p in products:
        data.append({
            'id': p.id,
            'name': p.name,
            'price': float(p.price), 
            'image_url': p.image_url,
            'category': {
                'id': p.category.id,
                'name': p.category.name,
                'color_code': p.category.color_code,
                'is_side_dish': getattr(p.category, 'is_side_dish', False)
            }
        })
    
    return Response({'status': 'success', 'data': data},status=status.HTTP_200_OK)
        

@api_view(['POST','DELETE'])
@csrf_exempt
@permission_classes([IsOwner])
def api_delete_product(request, p_id):
    pass


@api_view(['POST'])
@csrf_exempt
@permission_classes([IsOwner])
def api_update_product(request, p_id):
    pass

@api_view(['POST'])
@csrf_exempt
@permission_classes([IsOwner])
def api_sync_from_uploads(request):
    pass

