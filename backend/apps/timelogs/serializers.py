from rest_framework import serializers
from .models import ProjectTimeLog, ProjectTimeLogBreak
from apps.users.serializers import UserSerializer
from apps.projects.serializers import ProjectSerializer
from apps.tasks.serializers import TaskSerializer

class ProjectTimeLogBreakSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectTimeLogBreak
        fields = '__all__'

class ProjectTimeLogSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    project_details = ProjectSerializer(source='project', read_only=True)
    task_details = TaskSerializer(source='task', read_only=True)
    breaks = ProjectTimeLogBreakSerializer(many=True, read_only=True)

    class Meta:
        model = ProjectTimeLog
        fields = '__all__'
        read_only_fields = ['user', 'company', 'approved_by']
        extra_kwargs = {
            'start_time': {'required': False, 'allow_null': True}
        }
