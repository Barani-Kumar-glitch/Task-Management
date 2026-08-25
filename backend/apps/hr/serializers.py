from rest_framework import serializers
from .models import Attendance, LeaveType, Leave
from apps.users.serializers import UserSerializer

class AttendanceSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)

    class Meta:
        model = Attendance
        fields = '__all__'
        read_only_fields = ['user', 'company']

class LeaveTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveType
        fields = '__all__'

class LeaveSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    leave_type_details = LeaveTypeSerializer(source='leave_type', read_only=True)

    class Meta:
        model = Leave
        fields = '__all__'
        read_only_fields = ['user', 'company', 'approved_by']
