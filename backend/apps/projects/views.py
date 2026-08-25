from rest_framework import viewsets, permissions
from .models import Project, ProjectCategory, ProjectMilestone
from .serializers import ProjectSerializer, ProjectCategorySerializer, ProjectMilestoneSerializer
from apps.users.permissions import IsAdminRole

class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return Project.objects.none()
        
        if user.role_type == 'ADMIN' or user.is_superuser:
            return Project.objects.filter(company=user.company)
        elif user.role_type == 'EMPLOYEE':
            return Project.objects.filter(company=user.company, members=user).distinct()
        elif user.role_type == 'CLIENT':
            return Project.objects.filter(company=user.company, client=user)
        return Project.objects.none()

    def _move_project_tasks_to_completed(self, project):
        if project.status == 'finished':
            from django.db.models import Q
            from apps.tasks.models import Task, TaskboardColumn
            completed_column = TaskboardColumn.objects.filter(
                company=project.company
            ).filter(Q(slug='completed') | Q(column_name__iexact='completed')).first()

            if not completed_column:
                completed_column = TaskboardColumn.objects.create(
                    company=project.company,
                    column_name='Completed',
                    slug='completed',
                    label_color='#2CB100',
                    priority=3
                )

            Task.objects.filter(project=project).update(board_column=completed_column)

    def perform_create(self, serializer):
        project = serializer.save(company=self.request.user.company)
        self._move_project_tasks_to_completed(project)

    def perform_update(self, serializer):
        project = serializer.save()
        self._move_project_tasks_to_completed(project)

class ProjectCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectCategorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.company:
            return ProjectCategory.objects.filter(company=user.company)
        return ProjectCategory.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

class ProjectMilestoneViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectMilestoneSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user.company:
            return ProjectMilestone.objects.none()
        
        if user.role_type == 'ADMIN' or user.is_superuser:
            return ProjectMilestone.objects.filter(company=user.company)
        elif user.role_type == 'CLIENT':
            return ProjectMilestone.objects.filter(company=user.company, project__client=user)
        else:
            return ProjectMilestone.objects.filter(company=user.company, project__members=user).distinct()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

