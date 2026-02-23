import json
import os
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import CommonData
from orders.models import OrderSession
from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
import logging

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([AllowAny])
def get_common_data(request):
    pass

@api_view(['GET'])
@csrf_exempt
def get_version(request):
    """
    取得目前系統版本號
    """
    version = os.environ.get('VERSION', 'unknown')

    return JsonResponse({
        "status": "success",
        "version": version,
        "environment": os.environ.get('GAE_ENV', 'local') 
    })
