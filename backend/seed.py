from datetime import date, timedelta, time
from api.models import Service, TimeSlot

print("Clearing old data...")
TimeSlot.objects.all().delete()
Service.objects.all().delete()

print("Creating services...")
s1 = Service.objects.create(name="Haircut", description="Professional men's or women's haircut with washing and styling.", price=25.00, duration_minutes=30)
s2 = Service.objects.create(name="Hair Coloring", description="Full permanent hair color.", price=80.00, duration_minutes=120)
s3 = Service.objects.create(name="Beard Trim", description="Quick trim, shape up and line up.", price=15.00, duration_minutes=15)

today = date.today()
tomorrow = today + timedelta(days=1)
day_after = today + timedelta(days=2)

print("Creating time slots...")
for d in [today, tomorrow, day_after]:
    # Haircut slots
    for h in [9, 10, 11, 13, 14]:
        TimeSlot.objects.create(service=s1, date=d, start_time=time(h, 0), end_time=time(h, 30))
        TimeSlot.objects.create(service=s1, date=d, start_time=time(h, 30), end_time=time(h+1, 0))
    # Coloring slots
    for h in [9, 13]:
        TimeSlot.objects.create(service=s2, date=d, start_time=time(h, 0), end_time=time(h+2, 0))
    # Beard trim slots
    for h in [15, 16]:
        TimeSlot.objects.create(service=s3, date=d, start_time=time(h, 0), end_time=time(h, 15))
        TimeSlot.objects.create(service=s3, date=d, start_time=time(h, 30), end_time=time(h, 45))

print("Seed completed successfully! Examples have been added.")
