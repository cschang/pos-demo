from rest_framework import serializers
from .models import Category



class CategorySerializer(serializers.ModelSerializer):
    def validate_color_code(self, value):
        if not value.startswith('#'):
            raise serializers.ValidationError("色碼必須以 # 開頭")
        return value

    class Meta:
        model = Category
        fields = ['id', 'name', 'color_code', 'display_order', 'is_side_dish']
        read_only_fields = ['id']