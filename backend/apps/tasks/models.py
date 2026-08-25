from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User
from apps.projects.models import Project

class TaskboardColumn(TenantModel):
    column_name = models.CharField(max_length=255)
    slug = models.CharField(max_length=255)
    label_color = models.CharField(max_length=20, default='#1d82f5')
    priority = models.IntegerField(default=0)

    class Meta:
        ordering = ['priority']

    def __str__(self):
        return self.column_name

class TaskLabel(TenantModel):
    label_name = models.CharField(max_length=255)
    color = models.CharField(max_length=20, default='#1d82f5')

    def __str__(self):
        return self.label_name

class Task(TenantModel):
    PRIORITY_CHOICES = (
        ('high', 'High'),
        ('medium', 'Medium'),
        ('low', 'Low'),
    )

    heading = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    start_date = models.DateField(blank=True, null=True)
    due_date = models.DateField(blank=True, null=True)
    project = models.ForeignKey(Project, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    board_column = models.ForeignKey(TaskboardColumn, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    users = models.ManyToManyField(User, related_name='assigned_tasks', blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='created_tasks')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    labels = models.ManyToManyField(TaskLabel, related_name='tasks', blank=True)
    estimate_hours = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    is_private = models.BooleanField(default=False)

    def __str__(self):
        return self.heading

class SubTask(TenantModel):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='subtasks')
    title = models.CharField(max_length=255)
    due_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=[('incomplete', 'Incomplete'), ('complete', 'Complete')], default='incomplete')

    def __str__(self):
        return self.title

class TaskComment(TenantModel):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='task_comments')
    comment = models.TextField()

    def __str__(self):
        return f"Comment by {self.user.username} on {self.task.heading}"
