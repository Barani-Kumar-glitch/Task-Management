from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User

class LeadPipeline(TenantModel):
    name = models.CharField(max_length=255)
    default = models.BooleanField(default=False)

    def __str__(self):
        return self.name

class LeadPipelineStage(TenantModel):
    pipeline = models.ForeignKey(LeadPipeline, on_delete=models.CASCADE, related_name='stages')
    name = models.CharField(max_length=255)
    slug = models.CharField(max_length=255)
    priority = models.IntegerField(default=0)
    label_color = models.CharField(max_length=20, default='#1d82f5')

    class Meta:
        ordering = ['priority']

    def __str__(self):
        return self.name

class Lead(TenantModel):
    client_name = models.CharField(max_length=255)
    client_email = models.EmailField()
    company_name = models.CharField(max_length=255, blank=True, null=True)
    mobile = models.CharField(max_length=50, blank=True, null=True)
    value = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    currency_code = models.CharField(max_length=10, default='USD')
    pipeline = models.ForeignKey(LeadPipeline, on_delete=models.SET_NULL, null=True, blank=True, related_name='leads')
    stage = models.ForeignKey(LeadPipelineStage, on_delete=models.SET_NULL, null=True, blank=True, related_name='leads')
    agent = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='leads')
    note = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.client_name} - {self.company_name or 'Independent'}"

class Contract(TenantModel):
    contract_number = models.CharField(max_length=100)
    subject = models.CharField(max_length=255)
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='contracts')
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.subject
