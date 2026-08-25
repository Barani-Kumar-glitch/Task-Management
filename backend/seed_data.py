import os
import django
from datetime import date, timedelta
from django.utils import timezone

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.company.models import Company
from apps.users.models import User
from apps.projects.models import Project, ProjectCategory
from apps.tasks.models import Task, TaskboardColumn, SubTask
from apps.timelogs.models import ProjectTimeLog
from apps.crm.models import Lead, LeadPipeline, LeadPipelineStage
from apps.finance.models import Invoice, InvoiceItem
from apps.hr.models import Attendance, LeaveType
from apps.support.models import Ticket

def seed():
    print("Seeding initial Worksuite database records...")

    # 1. Company
    company = Company.objects.filter(company_email="admin@worksuite.com").first()
    if not company:
        company = Company.objects.create(
            company_name="Worksuite Enterprise",
            company_email="admin@worksuite.com",
            currency_code="USD",
            currency_symbol="$",
            header_color="#1d82f5"
        )

    # 2. Users
    admin = User.objects.filter(username="admin").first()
    if not admin:
        admin = User.objects.create_superuser(
            username="admin",
            email="admin@worksuite.com",
            password="admin",
            first_name="Super",
            last_name="Admin",
            company=company,
            role_type="ADMIN"
        )
    else:
        admin.company = company
        admin.save()

    emp1, _ = User.objects.get_or_create(
        username="john_doe",
        defaults={
            "email": "john@worksuite.com",
            "first_name": "John",
            "last_name": "Doe",
            "company": company,
            "role_type": "EMPLOYEE"
        }
    )
    emp1.set_password("password")
    emp1.save()

    client1, _ = User.objects.get_or_create(
        username="acme_corp",
        defaults={
            "email": "contact@acme.com",
            "first_name": "Acme",
            "last_name": "Corp",
            "company": company,
            "role_type": "CLIENT"
        }
    )
    client1.set_password("password")
    client1.save()

    # 3. Taskboard Columns
    col_incomplete, _ = TaskboardColumn.objects.get_or_create(
        company=company, slug="incomplete",
        defaults={"column_name": "Incomplete", "label_color": "#1d82f5", "priority": 1}
    )
    col_doing, _ = TaskboardColumn.objects.get_or_create(
        company=company, slug="doing",
        defaults={"column_name": "Doing", "label_color": "#FCBD01", "priority": 2}
    )
    col_completed, _ = TaskboardColumn.objects.get_or_create(
        company=company, slug="completed",
        defaults={"column_name": "Completed", "label_color": "#2CB100", "priority": 3}
    )

    # 4. Project Categories & Projects
    cat_web, _ = ProjectCategory.objects.get_or_create(company=company, category_name="Web Development")

    proj1, _ = Project.objects.get_or_create(
        company=company,
        project_name="E-Commerce Platform Redesign",
        defaults={
            "project_summary": "Complete UI/UX redesign and Django REST API integration for online retail platform.",
            "start_date": date.today() - timedelta(days=30),
            "deadline": date.today() + timedelta(days=60),
            "category": cat_web,
            "client": client1,
            "budget": 15000.00,
            "status": "in progress",
            "completion_percent": 65
        }
    )
    proj1.members.add(emp1)

    proj2, _ = Project.objects.get_or_create(
        company=company,
        project_name="Mobile Banking App Migration",
        defaults={
            "project_summary": "Migrating native apps to React Native hybrid architecture.",
            "start_date": date.today() - timedelta(days=15),
            "deadline": date.today() + timedelta(days=45),
            "category": cat_web,
            "client": client1,
            "budget": 28000.00,
            "status": "in progress",
            "completion_percent": 30
        }
    )

    # 5. Tasks
    task1, _ = Task.objects.get_or_create(
        company=company,
        heading="Setup PostgreSQL Database Schema",
        defaults={
            "description": "Configure PostgreSQL models, Foreign Keys, and tenant scoping.",
            "project": proj1,
            "board_column": col_completed,
            "priority": "high",
            "due_date": date.today() - timedelta(days=2),
            "created_by": admin,
            "estimate_hours": 8.00
        }
    )
    task1.users.add(emp1)

    task2, _ = Task.objects.get_or_create(
        company=company,
        heading="Build React Kanban Drag-and-Drop Taskboard",
        defaults={
            "description": "Implement interactive columns, state sync, and Quick Task drawer integration.",
            "project": proj1,
            "board_column": col_doing,
            "priority": "high",
            "due_date": date.today() + timedelta(days=5),
            "created_by": admin,
            "estimate_hours": 12.00
        }
    )
    task2.users.add(emp1)

    task3, _ = Task.objects.get_or_create(
        company=company,
        heading="Implement JWT Auth & Auto Token Refresh",
        defaults={
            "description": "Configure SimpleJWT refresh interceptor in Axios API client.",
            "project": proj2,
            "board_column": col_incomplete,
            "priority": "medium",
            "due_date": date.today() + timedelta(days=10),
            "created_by": admin,
            "estimate_hours": 6.00
        }
    )
    task3.users.add(emp1)

    SubTask.objects.get_or_create(company=company, task=task2, title="Create Task Card component", defaults={"status": "complete"})
    SubTask.objects.get_or_create(company=company, task=task2, title="Connect Taskboard API endpoints", defaults={"status": "incomplete"})

    # 6. Timelogs
    ProjectTimeLog.objects.get_or_create(
        company=company,
        project=proj1,
        task=task1,
        user=emp1,
        defaults={
            "start_time": timezone.now() - timedelta(hours=4),
            "end_time": timezone.now(),
            "memo": "Database schema design & migrations execution",
            "total_hours": 4.00,
            "total_minutes": 240
        }
    )

    # 7. CRM Leads
    pipeline, _ = LeadPipeline.objects.get_or_create(company=company, name="Default Pipeline", defaults={"default": True})
    stage_contacted, _ = LeadPipelineStage.objects.get_or_create(company=company, pipeline=pipeline, name="Contacted", defaults={"priority": 1})

    Lead.objects.get_or_create(
        company=company,
        client_name="Global Enterprise Inc",
        defaults={
            "client_email": "info@globalenterprise.com",
            "company_name": "Global Enterprise",
            "mobile": "+1-555-0199",
            "value": 45000.00,
            "pipeline": pipeline,
            "stage": stage_contacted,
            "agent": admin
        }
    )

    # 8. Finance Invoices
    inv, _ = Invoice.objects.get_or_create(
        company=company,
        invoice_number="INV-2026-001",
        defaults={
            "project": proj1,
            "client": client1,
            "issue_date": date.today() - timedelta(days=10),
            "due_date": date.today() + timedelta(days=20),
            "sub_total": 5000.00,
            "total": 5000.00,
            "status": "paid"
        }
    )
    InvoiceItem.objects.get_or_create(
        company=company,
        invoice=inv,
        item_name="Phase 1 Development Milestone",
        defaults={"quantity": 1, "unit_price": 5000.00, "amount": 5000.00}
    )

    # 9. Support Tickets
    Ticket.objects.get_or_create(
        company=company,
        ticket_number="TCK-1001",
        defaults={
            "subject": "Need assistance setting up API webhook notifications",
            "description": "Where can we configure custom webhook URLs for task status changes?",
            "status": "open",
            "priority": "high",
            "user": client1,
            "agent": admin
        }
    )

    # 10. HR Attendance & Leave Types
    LeaveType.objects.get_or_create(company=company, type_name="Casual Leave", defaults={"no_of_leaves": 12})
    Attendance.objects.get_or_create(
        company=company,
        user=emp1,
        clock_in_time=timezone.now() - timedelta(hours=8),
        defaults={
            "clock_out_time": timezone.now(),
            "clock_in_ip": "127.0.0.1",
            "late": False,
            "work_from_home": True
        }
    )

    print("Seed completed successfully!")

if __name__ == "__main__":
    seed()
