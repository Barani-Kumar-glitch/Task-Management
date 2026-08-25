from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Attendance, LeaveType, Leave
from .serializers import AttendanceSerializer, LeaveTypeSerializer, LeaveSerializer
from apps.users.permissions import IsAdminOrEmployeeRole

class AttendanceViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSerializer
    permission_classes = [IsAdminOrEmployeeRole]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'CLIENT':
            return Attendance.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Attendance.objects.filter(company=user.company)
        return Attendance.objects.filter(company=user.company, user__role_type='EMPLOYEE')

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)

    @action(detail=False, methods=['post'])
    def clock_in(self, request):
        user = request.user
        today = timezone.now().date()
        existing = Attendance.objects.filter(company=user.company, user=user, clock_in_time__date=today).first()
        if existing and not existing.clock_out_time:
            return Response({'detail': 'Already clocked in today'}, status=status.HTTP_400_BAD_REQUEST)
        
        attendance = Attendance.objects.create(
            company=user.company,
            user=user,
            clock_in_time=timezone.now(),
            work_from_home=request.data.get('work_from_home', False)
        )
        return Response(AttendanceSerializer(attendance).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def clock_out(self, request):
        user = request.user
        attendance = Attendance.objects.filter(company=user.company, user=user, clock_out_time__isnull=True).last()
        if not attendance:
            return Response({'detail': 'No active clock-in found'}, status=status.HTTP_400_BAD_REQUEST)
        
        attendance.clock_out_time = timezone.now()
        attendance.save()
        return Response(AttendanceSerializer(attendance).data, status=status.HTTP_200_OK)

class LeaveTypeViewSet(viewsets.ModelViewSet):
    serializer_class = LeaveTypeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return LeaveType.objects.filter(company=user.company)
        return LeaveType.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class LeaveViewSet(viewsets.ModelViewSet):
    serializer_class = LeaveSerializer
    permission_classes = [IsAdminOrEmployeeRole]

    def get_queryset(self):
        user = self.request.user
        if not user.company or user.role_type == 'CLIENT':
            return Leave.objects.none()
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Leave.objects.filter(company=user.company)
        return Leave.objects.filter(company=user.company, user=user)

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        if not (request.user.role_type == 'ADMIN' or request.user.is_superuser):
            return Response({'detail': 'Admin permission required'}, status=status.HTTP_403_FORBIDDEN)
        leave = self.get_object()
        leave.status = 'approved'
        leave.approved_by = request.user
        leave.save()
        return Response(LeaveSerializer(leave).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        if not (request.user.role_type == 'ADMIN' or request.user.is_superuser):
            return Response({'detail': 'Admin permission required'}, status=status.HTTP_403_FORBIDDEN)
        leave = self.get_object()
        leave.status = 'rejected'
        leave.approved_by = request.user
        leave.save()
        return Response(LeaveSerializer(leave).data)

