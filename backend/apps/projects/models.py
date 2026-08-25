from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User

class ProjectCategory(TenantModel):
    category_name = models.CharField(max_length=255)

    def __str__(self):
        return self.category_name

class Project(TenantModel):
    STATUS_CHOICES = (
        ('in progress', 'In Progress'),
        ('on hold', 'On Hold'),
        ('not started', 'Not Started'),
        ('canceled', 'Canceled'),
        ('finished', 'Finished'),
    )

    project_name = models.CharField(max_length=255)
    project_summary = models.TextField(blank=True, null=True)
    start_date = models.DateField()
    deadline = models.DateField(blank=True, null=True)
    category = models.ForeignKey(ProjectCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='projects')
    client = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='client_projects')
    members = models.ManyToManyField(User, related_name='projects_member', blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency_code = models.CharField(max_length=10, default='USD')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='in progress')
    calculate_task_progress = models.BooleanField(default=True)
    completion_percent = models.IntegerField(default=0)

    def __str__(self):
        return self.project_name

class ProjectMilestone(TenantModel):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='milestones')
    milestone_title = models.CharField(max_length=255)
    summary = models.TextField(blank=True, null=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=[('incomplete', 'Incomplete'), ('complete', 'Complete')], default='incomplete')

    def __str__(self):
        return self.milestone_title
