from rest_framework import serializers
from .models import Invoice, InvoiceItem, Expense
from apps.users.serializers import UserSerializer
from apps.projects.serializers import ProjectSerializer

class InvoiceItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceItem
        fields = '__all__'

class InvoiceSerializer(serializers.ModelSerializer):
    client_details = UserSerializer(source='client', read_only=True)
    project_details = ProjectSerializer(source='project', read_only=True)
    items = InvoiceItemSerializer(many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = '__all__'

class ExpenseSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    project_details = ProjectSerializer(source='project', read_only=True)

    class Meta:
        model = Expense
        fields = '__all__'
