from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Task, TaskboardColumn, SubTask, TaskComment, TaskLabel
from .serializers import (
    TaskSerializer, TaskboardColumnSerializer, SubTaskSerializer,
    TaskCommentSerializer, TaskLabelSerializer
)

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return Task.objects.none()
        
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Task.objects.filter(company=user.company)
        elif user.role_type == 'EMPLOYEE':
            return Task.objects.filter(company=user.company).filter(Q(users=user) | Q(created_by=user)).distinct()
        elif user.role_type == 'CLIENT':
            return Task.objects.filter(company=user.company, project__client=user)
        return Task.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, created_by=self.request.user)

    @action(detail=True, methods=['patch'])
    def change_column(self, request, pk=None):
        task = self.get_object()
        board_column_id = request.data.get('board_column_id')
        if board_column_id:
            try:
                column = TaskboardColumn.objects.get(id=board_column_id, company=request.user.company)
                task.board_column = column
                task.save()
                return Response(TaskSerializer(task).data)
            except TaskboardColumn.DoesNotExist:
                return Response({'error': 'Column not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'error': 'board_column_id required'}, status=status.HTTP_400_BAD_REQUEST)

class TaskboardColumnViewSet(viewsets.ModelViewSet):
    serializer_class = TaskboardColumnSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return TaskboardColumn.objects.filter(company=user.company)
        return TaskboardColumn.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class SubTaskViewSet(viewsets.ModelViewSet):
    serializer_class = SubTaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return SubTask.objects.filter(company=user.company)
        return SubTask.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class TaskCommentViewSet(viewsets.ModelViewSet):
    serializer_class = TaskCommentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return TaskComment.objects.filter(company=user.company)
        return TaskComment.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company, user=self.request.user)
