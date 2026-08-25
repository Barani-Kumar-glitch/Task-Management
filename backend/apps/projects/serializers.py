from rest_framework import serializers
from .models import Project, ProjectCategory, ProjectMilestone
from apps.users.serializers import UserSerializer

class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = '__all__'

class ProjectMilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectMilestone
        fields = '__all__'

class ProjectSerializer(serializers.ModelSerializer):
    client_details = UserSerializer(source='client', read_only=True)
    members_details = UserSerializer(source='members', many=True, read_only=True)
    category_details = ProjectCategorySerializer(source='category', read_only=True)

    class Meta:
        model = Project
        fields = '__all__'
