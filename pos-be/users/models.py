from django.contrib.auth.models import AbstractUser
from django.db import models

from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = (
        ('OWNER', '店長'),
        ('STAFF', '店員'),
        ('CUSTOMER', '顧客'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='CUSTOMER')
    
    store = models.ForeignKey(
        'store.Store', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='members'
    )
    
    phone = models.CharField(
        max_length=15, 
        unique=True, 
        null=True, 
        blank=True, 
        verbose_name="手機號碼"
    )
    
    birthday = models.DateField(
        null=True, 
        blank=True, 
        verbose_name="生日"
    )
    
    GENDER_CHOICES = (
        ('M', '男'),
        ('F', '女'),
        ('O', '其他'),
    )
    gender = models.CharField(
        max_length=1, 
        choices=GENDER_CHOICES, 
        default='M', 
        verbose_name="性別"
    )

    total_spent = models.PositiveIntegerField(
        default=0, 
        verbose_name="累積金額"
    )

    def __str__(self):
        full_name = f"{self.last_name}{self.first_name}"
        return full_name if full_name else self.username