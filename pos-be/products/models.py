from django.db import models
import uuid
from django.utils import timezone
from datetime import timedelta


class Category(models.Model):
    name = models.CharField(max_length=50, verbose_name="類別名稱")
    color_code = models.CharField(
        max_length=7, default="#FFFFFF", verbose_name="色碼")
    display_order = models.IntegerField(default=0, verbose_name="排序")
    is_side_dish = models.BooleanField(default=False, verbose_name="是否為小菜")
    store = models.ForeignKey('store.Store', on_delete=models.CASCADE, null=True, blank=True)
    class Meta:
        verbose_name_plural = "產品類別"

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=100)
    price = models.PositiveIntegerField(default=0, verbose_name="價格")
    category = models.ForeignKey('Category', on_delete=models.CASCADE)
    image_url = models.URLField(max_length=500, null=True, blank=True)
    is_active = models.BooleanField(default=True, verbose_name="是否上架")
    display_order = models.IntegerField(default=0, verbose_name="顯示順序")
    store = models.ForeignKey(
        'store.Store',
        on_delete=models.CASCADE,
        related_name='products',
        null=True,  
        blank=True
    )
    class Meta:
        ordering = ['display_order', 'id']
        verbose_name_plural = "產品"

    def __str__(self):
        return self.name


class CommonData(models.Model):

    name = models.CharField(max_length=100, verbose_name="英文名稱")
    zh_name = models.CharField(max_length=100, verbose_name="中文名稱 (ZH)")
    value = models.TextField(verbose_name="數值/內容")
    order = models.IntegerField(default=0, db_index=True, verbose_name="排序權重")
    create_at = models.DateTimeField(auto_now_add=True, verbose_name="建立時間")
    update_at = models.DateTimeField(auto_now=True, verbose_name="更新時間")

    store = models.ForeignKey(
        'store.Store',
        on_delete=models.CASCADE,
        related_name='common_data',
        null=True,
        blank=True,
        verbose_name="所屬商店"
    )

    class Meta:
        verbose_name = "資料項目"
        verbose_name_plural = "項目資料表"
        indexes = [
            models.Index(fields=['store', 'name']),
        ]

    def __str__(self):
        return self.name



