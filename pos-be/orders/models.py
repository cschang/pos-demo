from django.db import models
import uuid
from django.utils import timezone
from datetime import timedelta
from django.db import transaction
from django.conf import settings 

class Order(models.Model):

    STATUS_CHOICES = [
        ('pending', '新訂單'),
        ('preparing', '製作中'),
        ('finished', '已出餐'),
        ('cancelled', '已取消'),
    ]

    DINING_TYPE_CHOICES = [
        ('dine_in', '內用'),
        ('take_out', '外帶'),
    ]
    session_token = models.CharField(max_length=100, null=True, blank=True)
    dining_type = models.CharField(
        max_length=20, choices=DINING_TYPE_CHOICES, verbose_name="用餐方式")
    dining_number = models.CharField(max_length=50, verbose_name="桌號/外帶號碼")
    total_price = models.IntegerField(default=0, verbose_name="總金額")
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name="訂單狀態")
    notes = models.TextField(blank=True, null=True, verbose_name="全單備註")

    created_at = models.DateTimeField(auto_now_add=True, verbose_name="新增時間")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="更新時間")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='created_orders',
        verbose_name="點餐人員"
    )

    store = models.ForeignKey(
        'store.Store',
        on_delete=models.CASCADE,
        related_name='orders',
        null=True,
        blank=True,
        verbose_name="所屬商店"
    )
    order_sn = models.CharField(
        max_length=20,
        unique=True,
        editable=False,
        verbose_name="訂單編號",
        db_index=True
    )

    def save(self, *args, **kwargs):
        if not self.order_sn:
            today_str = timezone.localdate().strftime('%Y%m%d')

            with transaction.atomic():
                today_count = Order.objects.filter(
                    store=self.store,
                    created_at__date=timezone.localdate()
                ).count()

                new_sn = f"{today_str}{(today_count + 1):03d}"

                while Order.objects.filter(order_sn=new_sn).exists():
                    today_count += 1
                    new_sn = f"{today_str}{(today_count + 1):03d}"

                self.order_sn = new_sn

        super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "訂單"
        indexes = [
            models.Index(fields=['store', 'created_at']),
        ]

    def __str__(self):
        return f"Order {self.id} - {self.dining_number} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey('products.Product', on_delete=models.SET_NULL, null=True)
    product_name = models.CharField(
        max_length=255, verbose_name="產品名稱")  
    price = models.IntegerField(default=0, verbose_name="單價")
    quantity = models.PositiveIntegerField(default=1, verbose_name="數量")
    spicy = models.CharField(max_length=50, blank=True,
                             null=True, verbose_name="辣度")
    is_side_dish = models.BooleanField(default=False)

    attached_to = models.ForeignKey(
        'self', on_delete=models.SET_NULL, null=True, blank=True, related_name='side_dishes')

    def __str__(self):
        return f"{self.product_name} x {self.quantity}"


class OrderSession(models.Model):

    store = models.ForeignKey('store.Store', on_delete=models.CASCADE)
    token = models.CharField(max_length=100, unique=True, default=uuid.uuid4)
    is_claimed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['store', 'token']),
        ]

    def is_valid(self):
        now = timezone.now()
        expiry_time = self.created_at + timedelta(hours=2)
        is_expired = now > expiry_time

        return not is_expired

    def __str__(self):
        return f"點餐 Session: {self.token[:8]} (建立於 {self.created_at})"
