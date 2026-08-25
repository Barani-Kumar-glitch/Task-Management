from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Invoice, Expense
from .serializers import InvoiceSerializer, ExpenseSerializer
from apps.users.permissions import IsAdminRole

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'EMPLOYEE':
            return Invoice.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Invoice.objects.filter(company=user.company)
        elif user.role_type == 'CLIENT':
            return Invoice.objects.filter(company=user.company, client=user)
        return Invoice.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'CLIENT':
            return Expense.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Expense.objects.filter(company=user.company)
        return Expense.objects.filter(company=user.company, user=user)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        if not (request.user.role_type == 'ADMIN' or request.user.is_superuser):
            return Response({'detail': 'Admin permission required'}, status=status.HTTP_403_FORBIDDEN)
        expense = self.get_object()
        expense.status = 'approved'
        expense.save()
        return Response(ExpenseSerializer(expense).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        if not (request.user.role_type == 'ADMIN' or request.user.is_superuser):
            return Response({'detail': 'Admin permission required'}, status=status.HTTP_403_FORBIDDEN)
        expense = self.get_object()
        expense.status = 'rejected'
        expense.save()
        return Response(ExpenseSerializer(expense).data)

