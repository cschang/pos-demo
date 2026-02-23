from django.db import models

# Create your models here.

class Store(models.Model):
    class StoreType(models.TextChoices):
        BEVERAGE = "BEVERAGE", "飲料店"
        BREAKFAST = "BREAKFAST", "早餐店"
        HOTPOT = "HOTPOT", "火鍋店"
        OTHER = "OTHER", "其他"

    name = models.CharField(max_length=100)
    store_type = models.CharField(
        max_length=20, 
        choices=StoreType.choices, 
        default=StoreType.HOTPOT 
    )
    slug = models.SlugField(unique=True, null=True, blank=True) 
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class StoreSetting(models.Model):
    
    store = models.OneToOneField(Store, related_name='setting', on_delete=models.CASCADE)
    
    is_manual_closed = models.BooleanField(default=False, verbose_name="手動關店")
    
    open_time_1 = models.TimeField(null=True, blank=True, verbose_name="上午開始")
    close_time_1 = models.TimeField(null=True, blank=True, verbose_name="上午結束")
    open_time_2 = models.TimeField(null=True, blank=True, verbose_name="下午開始")
    close_time_2 = models.TimeField(null=True, blank=True, verbose_name="下午結束")

    member_cumulative_spending = models.PositiveIntegerField(default=100, verbose_name="會員累積消費")
    member_discount = models.PositiveIntegerField(default=100, verbose_name="會員折扣")
    non_member_cumulative_spending = models.PositiveIntegerField(default=100, verbose_name="非會員累積消費")
    non_member_discount = models.PositiveIntegerField(default=100, verbose_name="非會員折扣")

    class Meta:
        verbose_name = "店家設定"

    def __str__(self):
        return f"{self.store.name} - 店家設定"

class OffDay(models.Model):
    store = models.ForeignKey(Store, on_delete=models.CASCADE, related_name='off_days', null=True)
    date = models.DateField() 
    reason = models.CharField(max_length=200, blank=True)

    class Meta:
        unique_together = ('store', 'date')

    def __str__(self):
        return f"{self.store.name} - {self.date}"