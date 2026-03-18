from rest_framework import serializers
from .models import Service, TimeSlot, Reservation

class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'

class TimeSlotSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    class Meta:
        model = TimeSlot
        fields = '__all__'

class ReservationSerializer(serializers.ModelSerializer):
    time_slot = TimeSlotSerializer(read_only=True)
    time_slot_id = serializers.PrimaryKeyRelatedField(
        queryset=TimeSlot.objects.filter(is_booked=False),
        source='time_slot',
        write_only=True
    )

    class Meta:
        model = Reservation
        fields = '__all__'
