from django.db import models

class Company(models.Model):
    company_name = models.CharField(max_length=255)
    company_email = models.EmailField(unique=True)
    company_phone = models.CharField(max_length=50, blank=True, null=True)
    website = models.URLField(blank=True, null=True)
    logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    favicon = models.ImageField(upload_to='favicons/', blank=True, null=True)
    currency_code = models.CharField(max_length=10, default='USD')
    currency_symbol = models.CharField(max_length=10, default='$')
    timezone = models.CharField(max_length=100, default='UTC')
    date_format = models.CharField(max_length=50, default='Y-m-d')
    header_color = models.CharField(max_length=20, default='#1d82f5')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.company_name
