from django.db import models
from apps.core.models import TenantModel
from apps.users.models import User

class Ticket(TenantModel):
    STATUS_CHOICES = (
        ('open', 'Open'),
        ('pending', 'Pending'),
        ('resolved', 'Resolved'),
        ('closed', 'Closed'),
    )
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    )

    ticket_number = models.CharField(max_length=100)
    subject = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tickets')
    agent = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tickets')

    def __str__(self):
        return f"Ticket #{self.ticket_number} - {self.subject}"

class TicketReply(TenantModel):
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name='replies')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ticket_replies')
    message = models.TextField()

    def __str__(self):
        return f"Reply by {self.user.username} on #{self.ticket.ticket_number}"

class KnowledgeBase(TenantModel):
    heading = models.CharField(max_length=255)
    description = models.TextField()
    category_name = models.CharField(max_length=100, default='General')

    def __str__(self):
        return self.heading

class Notice(TenantModel):
    heading = models.CharField(max_length=255)
    description = models.TextField()
    to_department = models.CharField(max_length=100, default='all')

    def __str__(self):
        return self.heading
