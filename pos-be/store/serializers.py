from rest_framework import serializers
from .models import StoreSetting

class StoreSettingSerializer(serializers.ModelSerializer):
    store_name = serializers.ReadOnlyField(source='store.name')

    class Meta:
        model = StoreSetting
        fields = [
            'store_name',         
            'is_manual_closed', 
            'open_time_1', 
            'close_time_1', 
            'open_time_2', 
            'close_time_2', 
            'member_discount',
            'non_member_discount',
            'member_cumulative_spending',
            'non_member_cumulative_spending',
        ]

class StoreSettingGuestSerializer(serializers.ModelSerializer):
    store_name = serializers.ReadOnlyField(source='store.name')

    class Meta:
        model = StoreSetting
        fields = [
            'store_name', 
            'is_manual_closed', 
            'open_time_1', 'close_time_1', 
            'open_time_2', 'close_time_2',
            'member_cumulative_spending',
        ]

class StoreSettingManagerSerializer(StoreSettingGuestSerializer): 
    class Meta(StoreSettingGuestSerializer.Meta): 
        fields = StoreSettingGuestSerializer.Meta.fields + [
            'non_member_cumulative_spending',
            'member_discount', 
            'non_member_discount',
        ]