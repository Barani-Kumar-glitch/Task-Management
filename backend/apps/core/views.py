from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Sum, Count, Q

from apps.projects.models import Project
from apps.tasks.models import Task
from apps.timelogs.models import ProjectTimeLog
from apps.finance.models import Invoice
from apps.users.models import User

class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        company = request.user.company
        if not company:
            return Response({
                'totalProjects': 0,
                'totalTasks': 0,
                'pendingTasks': 0,
                'totalHoursLogged': '0.0',
                'totalInvoices': '$0.00',
                'totalEmployees': 0,
                'completionRate': 0,
            })

        total_projects = Project.objects.filter(company=company).count()
        total_tasks = Task.objects.filter(company=company).count()
        pending_tasks = Task.objects.filter(
            company=company
        ).exclude(board_column__slug='completed').count()

        hours_agg = ProjectTimeLog.objects.filter(company=company).aggregate(total=Sum('total_hours'))
        total_hours = float(hours_agg['total'] or 0.0)

        invoice_agg = Invoice.objects.filter(company=company).aggregate(total=Sum('total'))
        total_invoice_amount = float(invoice_agg['total'] or 0.0)

        total_employees = User.objects.filter(company=company, role_type='EMPLOYEE').count()

        completed_tasks = Task.objects.filter(company=company, board_column__slug='completed').count()
        completion_rate = round((completed_tasks / total_tasks * 100), 1) if total_tasks > 0 else 0.0

        return Response({
            'totalProjects': total_projects,
            'totalTasks': total_tasks,
            'pendingTasks': pending_tasks,
            'totalHoursLogged': f"{total_hours:.1f}",
            'totalInvoices': f"{company.currency_symbol}{total_invoice_amount:,.2f}",
            'totalEmployees': total_employees,
            'completionRate': completion_rate,
        })
