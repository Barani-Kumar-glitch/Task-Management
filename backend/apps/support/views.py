from django.db.models import Q
from rest_framework import viewsets, permissions
from .models import Ticket, TicketReply, KnowledgeBase, Notice
from .serializers import TicketSerializer, TicketReplySerializer, KnowledgeBaseSerializer, NoticeSerializer

class TicketViewSet(viewsets.ModelViewSet):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return Ticket.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Ticket.objects.filter(company=user.company)
        elif user.role_type == 'EMPLOYEE':
            return Ticket.objects.filter(company=user.company).filter(Q(agent=user) | Q(user=user)).distinct()
        elif user.role_type == 'CLIENT':
            return Ticket.objects.filter(company=user.company, user=user)
        return Ticket.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)

class TicketReplyViewSet(viewsets.ModelViewSet):
    serializer_class = TicketReplySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return TicketReply.objects.filter(company=user.company)
        return TicketReply.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)

class KnowledgeBaseViewSet(viewsets.ModelViewSet):
    serializer_class = KnowledgeBaseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return KnowledgeBase.objects.filter(company=user.company)
        return KnowledgeBase.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class NoticeViewSet(viewsets.ModelViewSet):
    serializer_class = NoticeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return Notice.objects.filter(company=user.company)
        return Notice.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)
