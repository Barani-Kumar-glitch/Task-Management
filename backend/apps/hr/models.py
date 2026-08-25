from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User

class Attendance(TenantModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attendances')
    clock_in_time = models.DateTimeField()
    clock_out_time = models.DateTimeField(blank=True, null=True)
    clock_in_ip = models.CharField(max_length=50, blank=True, null=True)
    clock_out_ip = models.CharField(max_length=50, blank=True, null=True)
    late = models.BooleanField(default=False)
    half_day = models.BooleanField(default=False)
    work_from_home = models.BooleanField(default=False)

    def __str__(self):
        return f"Attendance #{self.id} - {self.user.username}"

class LeaveType(TenantModel):
    type_name = models.CharField(max_length=100)
    color = models.CharField(max_length=20, default='#1d82f5')
    no_of_leaves = models.IntegerField(default=12)

    def __str__(self):
        return self.type_name

class Leave(TenantModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='leaves')
    leave_type = models.ForeignKey(LeaveType, on_delete=models.CASCADE, related_name='leaves')
    leave_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')], default='pending')
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_leaves')

    def __str__(self):
        return f"Leave for {self.user.username} on {self.leave_date}"
