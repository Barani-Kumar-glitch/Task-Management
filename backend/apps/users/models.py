from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = (
        ('ADMIN', 'Admin'),
        ('EMPLOYEE', 'Employee'),
        ('CLIENT', 'Client'),
    )
    
    company = models.ForeignKey(
        'company.Company',
        on_delete=models.CASCADE,
        related_name='users',
        null=True,
        blank=True
    )
    role_type = models.CharField(max_length=20, choices=ROLE_CHOICES, default='EMPLOYEE')
    mobile = models.CharField(max_length=30, blank=True, null=True)
    gender = models.CharField(max_length=10, choices=[('male', 'Male'), ('female', 'Female'), ('others', 'Others')], default='male')
    image = models.ImageField(upload_to='user_avatars/', blank=True, null=True)
    locale = models.CharField(max_length=10, default='en')
    dark_theme = models.BooleanField(default=False)
    rtl = models.BooleanField(default=False)
    two_factor_enabled = models.BooleanField(default=False)
    two_factor_secret = models.CharField(max_length=255, blank=True, null=True)
    last_login_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.email})"

class Role(models.Model):
    company = models.ForeignKey('company.Company', on_delete=models.CASCADE, related_name='roles', null=True, blank=True)
    name = models.CharField(max_length=100)
    display_name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.display_name

class Permission(models.Model):
    name = models.CharField(max_length=100)
    display_name = models.CharField(max_length=100)
    module_name = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.module_name} - {self.display_name}"
