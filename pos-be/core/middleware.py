from rest_framework_simplejwt.authentication import JWTAuthentication
from django.http import JsonResponse
from rest_framework import status
from django.utils import timezone
from datetime import timedelta
import json

class StoreIdMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        EXEMPT_PATHS = [
            '/admin/',
            '/api/auth/',
            '/static/',
            '/api/v1/user/token/',
            '/api/v1/user/register/'
        ]
        
        is_exempt = any(request.path.startswith(path) for path in EXEMPT_PATHS)
        request.store_id = None
        request.id = None
        request.session_token = None
        session_obj = None

        token = request.GET.get('session_token') 

        if not token and request.method == 'POST':
            content_type = request.META.get('CONTENT_TYPE', '')
            if 'application/json' in content_type and request.body:
                try:
                    body = json.loads(request.body)
                    token = body.get('session_token')
                    request.session_token = token
                except:
                    pass
 
        header = request.META.get('HTTP_AUTHORIZATION')
        if header and header.startswith('Bearer '):
            try:
                auth = JWTAuthentication()
                validated_token = auth.get_validated_token(header.split(' ')[1])
                user = auth.get_user(validated_token)
                if user and hasattr(user, 'store'):
                    request.id = user.id 
                    request.store_id = user.store.id
            except:
                pass 

        if token and not request.store_id:
                from orders.models import OrderSession 
                session_obj = OrderSession.objects.filter(token=token).select_related('store').first()
                if session_obj:
                    request.store_id = session_obj.store.id

        if not request.store_id and hasattr(request, 'user') and request.user.is_authenticated:
            if hasattr(request.user, 'store'):
                request.store_id = request.user.store.id

        if session_obj :
            now = timezone.now()
            expire_at = session_obj.created_at + timedelta(hours=2)

            if now > expire_at:
                return JsonResponse({
                    "status": "error",
                    "message": "此點餐連結已過期 (超過 2 小時)，請聯繫店員重新掃描"
                }, status=403)

        if not is_exempt and not request.store_id:
            print('request.path: ',request.path ," ,request.store_id : ",request.store_id )
            return JsonResponse({
                'status': 'error',
                'message': '無法識別店家資訊，請重新掃碼或登入'
            }, status=status.HTTP_403_FORBIDDEN)

        return self.get_response(request)