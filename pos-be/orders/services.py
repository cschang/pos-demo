from django.db import transaction
from .models import Order, OrderItem
from decimal import Decimal

class OrderService:
    @staticmethod
    @transaction.atomic
    def create_order(store_id, session_token, data, user):
  
        creator = user if user and user.is_authenticated else None
        order = Order.objects.create(
            dining_type=data.get('dining_type'),
            dining_number=data.get('dining_number'),
            total_price=data.get('total_price'),
            notes=data.get('notes', ''),
            status='pending',
            store_id=store_id,
            session_token=session_token,
            created_by=creator
        )

        id_map = {}

        for item in data.get('items', []):
            new_item = OrderItem.objects.create(
                order=order,
                product_name=item.get('name'),
                price=item.get('price'),
                quantity=item.get('quantity'),
                spicy=item.get('spicy', ''),
                is_side_dish=item.get('isSideDish', False)
            )
            frontend_id = item.get('cartId')
            if frontend_id:
                id_map[frontend_id] = new_item

        for item in data.get('items', []):
            attached_to_frontend_id = item.get('attachedTo')
            current_frontend_id = item.get('cartId')

            if attached_to_frontend_id and attached_to_frontend_id in id_map:
                current_db_item = id_map[current_frontend_id]
                parent_db_item = id_map[attached_to_frontend_id]

                current_db_item.attached_to = parent_db_item
                current_db_item.save()
        
        return order

    @staticmethod
    @transaction.atomic
    def update_order(order, data):
        
        new_status = data.get('status')
        if new_status:
            order.status = new_status

        new_items = data.get('items', [])
        added_total = 0

        for item in new_items:
            OrderItem.objects.create(
                order=order,
                product_name=item.get('name'),
                price=item.get('price'),
                quantity=item.get('quantity'),
                spicy=item.get('spicy', ''),
                is_side_dish=item.get('isSideDish', False),
            )
            added_total += int(item.get('total', 0))

        if added_total > 0:
            order.total_price = int(order.total_price) + added_total
            
        order.save()
        return order
