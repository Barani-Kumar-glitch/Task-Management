from django.db import models

class TenantManager(models.Manager):
    def for_company(self, company):
        return self.get_queryset().filter(company=company)

class TenantModel(models.Model):
    company = models.ForeignKey(
        'company.Company',
        on_delete=models.CASCADE,
        related_name="%(class)s_set",
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = TenantManager()

    class Meta:
        abstract = True
