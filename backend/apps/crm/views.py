from rest_framework import viewsets, permissions
from .models import Lead, LeadPipeline, LeadPipelineStage, Contract
from .serializers import LeadSerializer, LeadPipelineSerializer, LeadPipelineStageSerializer, ContractSerializer
from apps.users.permissions import IsAdminRole

class LeadViewSet(viewsets.ModelViewSet):
    serializer_class = LeadSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return Lead.objects.filter(company=user.company)
        return Lead.objects.none()

    def perform_create(self, serializer):
        kwargs = {'company': self.request.user.company}
        if 'agent' not in serializer.validated_data or not serializer.validated_data.get('agent'):
            kwargs['agent'] = self.request.user
        serializer.save(**kwargs)

class LeadPipelineViewSet(viewsets.ModelViewSet):
    serializer_class = LeadPipelineSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return LeadPipeline.objects.filter(company=user.company)
        return LeadPipeline.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class ContractViewSet(viewsets.ModelViewSet):
    serializer_class = ContractSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return Contract.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Contract.objects.filter(company=user.company)
        elif user.role_type == 'CLIENT':
            return Contract.objects.filter(company=user.company, client=user)
        return Contract.objects.filter(company=user.company)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

