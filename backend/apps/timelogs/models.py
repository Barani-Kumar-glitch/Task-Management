from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User
from apps.projects.models import Project
from apps.tasks.models import Task

class ProjectTimeLog(TenantModel):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='time_logs', null=True, blank=True)
    task = models.ForeignKey(Task, on_delete=models.SET_NULL, related_name='time_logs', null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='time_logs')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField(blank=True, null=True)
    memo = models.TextField(blank=True, null=True)
    total_hours = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    total_minutes = models.IntegerField(default=0)
    approved = models.BooleanField(default=True)
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_time_logs')

    def __str__(self):
        return f"TimeLog #{self.id} by {self.user.username}"

class ProjectTimeLogBreak(TenantModel):
    time_log = models.ForeignKey(ProjectTimeLog, on_delete=models.CASCADE, related_name='breaks')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField(blank=True, null=True)
    reason = models.CharField(max_length=255, blank=True, null=True)
    total_hours = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    total_minutes = models.IntegerField(default=0)

    def __str__(self):
        return f"Break #{self.id} for TimeLog #{self.time_log.id}"
