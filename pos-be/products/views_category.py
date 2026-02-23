from django.db.models import ProtectedError

from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from .models import Category
from orders.models import OrderSession
from rest_framework.decorators import api_view, permission_classes
from core.permissions import IsOwner,IsStaff
from .serializers import CategorySerializer

@csrf_exempt
@api_view(['GET'])
@permission_classes([IsOwner])
def test_speed(request):
    return Response({'message': 'fast'}, status=status.HTTP_200_OK)


@api_view(['GET'])
def api_get_categories(request):
    sid = getattr(request, 'store_id', None)

    categories = Category.objects.filter(
        store_id=sid
    ).order_by('display_order', 'id')

    data = []
    for cat in categories:
        data.append({
            'id': cat.id,
            'name': cat.name,
            'color_code': cat.color_code,
            'display_order': cat.display_order,
            'is_side_dish': cat.is_side_dish
        })

    return Response({
            'status': 'success',
            'data': data
        }, status=status.HTTP_200_OK)


@csrf_exempt
@api_view(['POST'])
@permission_classes([IsOwner])
def api_add_category(request):
    pass

@csrf_exempt
@api_view(['POST'])
@permission_classes([IsOwner])
def api_update_category(request, cat_id):
    pass


@csrf_exempt
@api_view(['POST','DELETE'])
@permission_classes([IsOwner])
def api_delete_category(request, cat_id):
    pass
