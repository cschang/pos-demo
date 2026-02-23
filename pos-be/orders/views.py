from .services import OrderService
from django.db import transaction
from rest_framework.decorators import api_view
from .models import Order, OrderItem, OrderSession
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from django.utils import timezone
from datetime import timedelta, time, datetime
from rest_framework.response import Response
from rest_framework import status
from core.permissions import IsOwner, IsStaff

from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Count, F
from .serializers import OrderCreateResponseSerializer

import logging
logger = logging.getLogger(__name__)


@permission_classes([IsAuthenticated])
@api_view(['GET'])
def api_get_orders(request):

    sid = getattr(request, 'store_id', None)

    today = timezone.localdate()

    queryset = Order.objects.select_related('created_by').prefetch_related(
        'items'
    ).filter(store_id=sid, created_at__date=today)

    session_token = getattr(request, 'session_token', None)
    print("api_get_orders session_token: ",session_token)

    if session_token:
        queryset = queryset.filter(
            session_token=session_token).exclude(status='cancelled')

    orders = queryset.order_by('-created_at')

    order_list = []

    for order in orders:

        items_data = []
        for item in order.items.all():
            items_data.append({
                "id": item.id,
                "product_name": item.product_name,
                "price": float(item.price),
                "quantity": item.quantity,
                "spicy": item.spicy,
                "is_side_dish": item.is_side_dish,
                "attached_to": item.attached_to.id if item.attached_to else None,
            })

        order_list.append({
            "order_sn": order.order_sn[-3:],
            "total_price": order.total_price,
            "status": order.status,
            "created_at": timezone.localtime(order.created_at).strftime('%Y-%m-%d %H:%M:%S'),
            "created_by": order.created_by.username if order.created_by else "掃碼自點",
            "session_token": order.session_token,
            "items": items_data
        })

    return Response(order_list)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_create_order(request):
    try:
        data = request.data
       
        token = getattr(request, 'session_token', None)
        print("api_create_order session_token: ",token)
        sid = getattr(request, 'store_id', None)
        
        user = None
        
        if request.user.is_authenticated:
            user = request.user

        order = OrderService.create_order(sid, token, data, user)
        order.refresh_from_db()
        serializer = OrderCreateResponseSerializer(order)

        return Response({
            "status": "success",
            "message": "訂單已成功送出！",
            "order": serializer.data
        })

    except Exception as e:
        return Response({"status": "error", "message": f"建立訂單失敗: {str(e)}"}, status=400)


@api_view(['POST'])
@transaction.atomic
@permission_classes([AllowAny])
def api_update_order(request):
    try:
        session_token = getattr(request, 'session_token', None)
        print("api_update_order session_token: ",session_token  )
        if not session_token:
            return Response({"status": "error", "message": "未提供 session_token"}, status=400)

        order = Order.objects.select_for_update().filter(
            session_token=session_token
        ).exclude(
            status__in=['completed', 'cancelled']
        ).first()

        if not order:
            return Response({"status": "error", "message": "找不到該 Session 對應的進行中訂單"}, status=404)

        OrderService.update_order(order, request.data)

        return Response({
            "status": "success",
            "message": "訂單已成功追加餐點",
            "order_id": order.id,
            "new_total": order.total_price
        })

    except Exception as e:
        return Response({"status": "error", "message": str(e)}, status=500)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def api_delete_order(request, order_id):
    try:
        order = Order.objects.get(id=order_id)

        order.delete()

        return Response({
            "status": "success",
            "message": f"訂單 #{order_id} 已成功刪除"
        })

    except Order.DoesNotExist:
        return Response({
            "status": "error",
            "message": "找不到該訂單，可能已被刪除"
        }, status=404)

    except Exception as e:
        return Response({
            "status": "error",
            "message": str(e)
        }, status=500)


@api_view(['POST'])
def generate_order_token(request):
    sid = getattr(request, 'store_id', None)

    try:
        new_db_session = OrderSession.objects.create(
            store_id=sid
        )

        request.session['last_generated_token'] = str(new_db_session.token)
        request.session.modified = True

        return Response({
            "status": "success",
            "session_token": new_db_session.token,
            "expires_at": (new_db_session.created_at + timedelta(hours=2)).isoformat() if 'new_db_session' in locals() else None
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({
            'status': 'error',
            'message': f"建立 Session 失敗: {str(e)}"
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny]) 
def validate_order_token(request):
    token = request.data.get('session_token')

    if not token:
        return Response({"status": "error", "message": "缺少驗證金鑰"}, status=400)

    try:
        session = OrderSession.objects.get(token=token)

        now = timezone.now()
        expire_at = session.created_at + timedelta(hours=2)

        if now > expire_at:
            return Response({
                "status": "error",
                "message": "此點餐連結已過期 (超過 2 小時)，請聯繫店員重新掃描"
            }, status=403)

        if session.is_claimed:
            return Response({
                "status": "success",
                "message": "歡迎回來續點",
                "is_reentry": True
            })

        return Response({
            "status": "success",
            "message": "驗證成功，請開始點餐",
            "is_reentry": False
        })

    except OrderSession.DoesNotExist:
        return Response({"status": "error", "message": "無效的點餐連結"}, status=404)


@api_view(['GET'])
def get_order_history(request):

    token = request.query_params.get('session_token')
    user_id = getattr(request, 'id')
    today = timezone.localdate()

    queryset = Order.objects.prefetch_related(
        'items').filter(created_at__date=today)

    if token:
        orders = queryset.filter(
            session_token=token).exclude(status='cancelled')
        mode = "session"
    elif user_id:
        orders = queryset.filter(created_by_id=user_id)
        mode = "user"
    else:
        return Response({
            "status": "error",
            "message": "請提供有效的 session_token 或登入資訊"
        }, status=status.HTTP_400_BAD_REQUEST)

    one_day_ago = timezone.now() - timedelta(days=1)
    orders = queryset.filter(
        created_at__gte=one_day_ago
    ).exclude(status='finished')
    orders = orders.order_by('-created_at')

    serializer = OrderCreateResponseSerializer(orders, many=True)

    first_order = orders.first()

    return Response({
        "status": "success",
        "mode": mode,
        "dining_type": first_order.dining_type if first_order else None,
        "dining_number": first_order.dining_number if first_order else None,
        "session_token": token or (getattr(first_order, 'session_token', None)),
        "order_status": first_order.status if first_order else None,
        "orders": serializer.data
    })


class SaleSummaryView(APIView):
    def get(self, request):
        start_date_str = request.query_params.get('start_date', '').strip('/')
        end_date_str = request.query_params.get('end_date', '').strip('/')
        sid = getattr(request, 'store_id', 1)

        try:
            start_date = datetime.strptime(
                start_date_str, '%Y-%m-%d').date() if start_date_str else timezone.localdate()
            end_date = datetime.strptime(
                end_date_str, '%Y-%m-%d').date() if end_date_str else start_date

            start_dt = timezone.make_aware(
                datetime.combine(start_date, time.min))
            end_dt = timezone.make_aware(datetime.combine(end_date, time.max))
        except ValueError:
            return Response({"error": "日期格式錯誤"}, status=status.HTTP_400_BAD_REQUEST)

        orders_qs = Order.objects.filter(
            store_id=sid,
            created_at__range=(start_dt, end_dt),
            status='finished'
        )

        summary = orders_qs.aggregate(
            total_revenue=Sum('total_price'),
            total_orders=Count('id')
        )

        items_qs = OrderItem.objects.filter(order__in=orders_qs)

        product_stats = items_qs.values('product_name').annotate(
            qty=Sum('quantity'),
            amount=Sum(F('price') * F('quantity'))
        ).order_by('-qty')

        category_stats = items_qs.values(
            category_name=F('product__category__name')
        ).annotate(
            qty=Sum('quantity'),
            amount=Sum(F('price') * F('quantity'))
        ).order_by('-amount')

        return Response({
            "period": {
                "start": start_dt.strftime('%Y-%m-%d %H:%M:%S'),
                "end": end_dt.strftime('%Y-%m-%d %H:%M:%S')
            },
            "summary": {
                "total_revenue": float(summary['total_revenue'] or 0),
                "total_orders": summary['total_orders'] or 0
            },
            "charts": {
                "items": list(product_stats),      
                "categories": list(category_stats) 
            }
        })
