from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'price', 'quantity',
                  'spicy', 'is_side_dish', 'attached_to']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)  

    class Meta:
        model = Order
        fields = ['id', 'dining_type', 'dining_number', 'total_price',
                  'status', 'notes', 'items', 'created_at', 'updated_at']

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        return order
    
class OrderItemResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['product_name', 'price', 'quantity', 'spicy']

class OrderCreateResponseSerializer(serializers.ModelSerializer):

    order_sn = serializers.SerializerMethodField()
    
    items = OrderItemResponseSerializer(many=True, read_only=True)
    created_at = serializers.DateTimeField(format="%Y-%m-%d %H:%M:%S")

    class Meta:
        model = Order
        fields = [
            'order_sn', 
            'dining_number', 
            'total_price', 
            'created_at', 
            'items'
        ]

    def get_order_sn(self, obj):
        if obj.order_sn:
            return str(obj.order_sn)[-3:]
        return ""