from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import ProjectTimeLog, ProjectTimeLogBreak
from .serializers import ProjectTimeLogSerializer, ProjectTimeLogBreakSerializer
from apps.users.permissions import IsAdminOrEmployeeRole

class ProjectTimeLogViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectTimeLogSerializer
    permission_classes = [IsAdminOrEmployeeRole]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'CLIENT':
            return ProjectTimeLog.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return ProjectTimeLog.objects.filter(company=user.company)
        return ProjectTimeLog.objects.filter(company=user.company, user=user)

    def perform_create(self, serializer):
        kwargs = {'company': self.request.user.company, 'user': self.request.user}
        if 'start_time' not in serializer.validated_data or not serializer.validated_data['start_time']:
            kwargs['start_time'] = timezone.now()
        serializer.save(**kwargs)

    @action(detail=False, methods=['get'])
    def active_timer(self, request):
        if not request.user.company or request.user.role_type == 'CLIENT':
            return Response({'active': False}, status=status.HTTP_200_OK)
        active_log = ProjectTimeLog.objects.filter(
            company=request.user.company,
            user=request.user,
            end_time__isnull=True
        ).first()
        if active_log:
            return Response(ProjectTimeLogSerializer(active_log).data)
        return Response({'active': False}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def stop_timer(self, request, pk=None):
        time_log = self.get_object()
        if not time_log.end_time:
            time_log.end_time = timezone.now()
            start = time_log.start_time
            if timezone.is_naive(start):
                start = timezone.make_aware(start)
            duration = time_log.end_time - start
            total_sec = max(0, int(duration.total_seconds()))
            time_log.total_minutes = int(total_sec // 60)
            time_log.total_hours = round(total_sec / 3600.0, 2)
            time_log.save()
        return Response(ProjectTimeLogSerializer(time_log).data)

class ProjectTimeLogBreakViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectTimeLogBreakSerializer
    permission_classes = [IsAdminOrEmployeeRole]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'CLIENT':
            return ProjectTimeLogBreak.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return ProjectTimeLogBreak.objects.filter(company=user.company)
        return ProjectTimeLogBreak.objects.filter(company=user.company, time_log__user=user)

