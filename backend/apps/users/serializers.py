from rest_framework import serializers
from .models import User, Role, Permission
from apps.company.serializers import CompanySerializer

class UserSerializer(serializers.ModelSerializer):
    company_details = CompanySerializer(source='company', read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'role_type', 'mobile', 'gender', 'image', 'locale', 'dark_theme',
            'rtl', 'company', 'company_details', 'created_at'
        ]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role_type']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role_type=validated_data.get('role_type', 'EMPLOYEE')
        )
        return user
