import { useState, useEffect } from 'react';
import { client } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ChevronRight, ChevronLeft, Clock, CalendarDays, Loader2, Info } from 'lucide-react';
import { format, parseISO, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, isBefore, startOfDay, isWeekend } from 'date-fns';

interface Service { id: number; name: string; description: string; price: string; duration_minutes: number; }
interface TimeSlot { id: number; date: string; start_time: string; end_time: string; service_name: string; }

const stepVariants: any = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
};

const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone: string) => /^\+?[\d\s-]{9,}$/.test(phone);

export default function Booking() {
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  
  const [details, setDetails] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Calendar State
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  useEffect(() => {
    client.get('services/').then(res => setServices(res.data)).catch(console.error).finally(() => setLoadingServices(false));
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) {
      setLoadingSlots(true);
      client.get(`timeslots/?date=${selectedDate}`).then(res => {
        setTimeSlots(res.data.filter((s: any) => s.service === selectedService.id));
      }).catch(console.error).finally(() => setLoadingSlots(false));
    }
  }, [selectedDate, selectedService]);

  const handleNext = () => setStep(s => s + 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;
    const newErrors = { name: '', email: '', phone: '' };

    if (details.name.trim().length < 3) { newErrors.name = 'Please provide a valid full name.'; valid = false; }
    if (!validateEmail(details.email)) { newErrors.email = 'Please provide a valid email address.'; valid = false; }
    if (!validatePhone(details.phone)) { newErrors.phone = 'Please provide a valid phone number.'; valid = false; }
    
    setErrors(newErrors);
    if (!valid) return;

    setIsSubmitting(true);
    try {
      await client.post('reservations/', {
        time_slot_id: selectedTimeSlot?.id, customer_name: details.name, customer_email: details.email, customer_phone: details.phone
      });
      setStep(4);
    } catch (err) { alert('Reservation is no longer available or an error occurred.'); } 
    finally { setIsSubmitting(false); }
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    
    const rows = [];
    let days = [];
    let day = startDate;
    
    while (day <= endDate) {
        for (let i = 0; i < 7; i++) {
            const cloneDay = day;
            const formattedDate = format(cloneDay, 'd');
            const isPast = isBefore(day, startOfDay(new Date()));
            const isWknd = isWeekend(day);
            const isDisabled = isPast || isWknd;
            
            days.push(
                <button
                    key={day.toString()}
                    disabled={isDisabled}
                    onClick={() => { setSelectedDate(format(cloneDay, 'yyyy-MM-dd')); setSelectedTimeSlot(null); }}
                    className={`p-2 w-10 h-10 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition-colors
                    ${isDisabled ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50' : 
                      selectedDate === format(cloneDay, 'yyyy-MM-dd') ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30 font-bold' : 
                      !isSameMonth(day, monthStart) ? 'text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800' : 
                      'text-gray-700 dark:text-gray-300 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-600 dark:hover:text-brand-400'}`}
                >
                    {formattedDate}
                </button>
            );
            day = addDays(day, 1);
        }
        rows.push(<div className="grid grid-cols-7 w-full mb-2" key={day.toString()}>{days}</div>);
        days = [];
    }
    return <div className="w-full mt-4">{rows}</div>;
  };

  const steps = [
    { num: 1, title: 'Service' },
    { num: 2, title: 'Date & Time' },
    { num: 3, title: 'Details' },
    { num: 4, title: 'Done' }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
      {/* Main Content Area */}
      <div className="flex-grow w-full order-2 lg:order-1">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Book an Appointment</h2>
          <p className="text-gray-500 dark:text-gray-400">Select a service and find an available time that works for you.</p>
        </div>

        {/* Progress Tracker */}
        <div className="relative mb-10 mx-auto max-w-2xl">
          <div className="absolute left-0 top-1/2 -mt-[2px] w-full h-[4px] bg-gray-100 dark:bg-gray-800 rounded-full -z-10 shadow-inner">
            <motion.div 
              className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full" 
              initial={{ width: 0 }} animate={{ width: `${((step - 1) / 3) * 100}%` }} transition={{ duration: 0.5, ease: "anticipate" }}
            />
          </div>
          <div className="flex justify-between">
            {steps.map((s) => {
              const isActive = step >= s.num;
              const isCurrent = step === s.num;
              return (
                <div key={s.num} className="flex flex-col items-center relative group select-none">
                  <motion.div 
                    animate={isCurrent ? { scale: 1.1 } : { scale: 1 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors duration-300
                    ${isActive ? 'bg-brand-600 text-white shadow-brand-500/30' : 'bg-white text-gray-400 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800'}`}
                  >
                    {step > s.num && s.num !== 4 ? <CheckCircle size={20} /> : s.num}
                  </motion.div>
                  <span className={`absolute -bottom-6 text-xs font-semibold whitespace-nowrap transition-colors duration-300 
                  ${isActive ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{s.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 dark:border-gray-800/50 p-6 sm:p-10 relative overflow-hidden ring-1 ring-gray-900/5 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: SERVICE */}
            {step === 1 && (
              <motion.div key="step1" variants={stepVariants} initial="hidden" animate="visible" exit="exit">
                <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                  <span className="bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-2 rounded-lg"><Info size={20}/></span> Select a Service
                </h3>
                
                {loadingServices ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-brand-500" size={32} /></div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {services.map(s => {
                      const isSelected = selectedService?.id === s.id;
                      return (
                        <motion.div 
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          key={s.id} onClick={() => setSelectedService(s)}
                          className={`relative p-5 rounded-xl cursor-pointer transition-all duration-200 border-2 
                          ${isSelected ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-900/20 shadow-md shadow-brand-500/10' 
                                       : 'border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-800/30 hover:border-brand-200 dark:hover:border-gray-700 hover:shadow-sm'}`}
                        >
                          {isSelected && <div className="absolute top-4 right-4 text-brand-500"><CheckCircle size={24} className="fill-brand-100 dark:fill-brand-900"/></div>}
                          <h4 className="font-bold text-lg text-gray-900 dark:text-gray-100 pr-8">{s.name}</h4>
                          <p className="text-sm text-gray-500 mt-2 line-clamp-2 h-10">{s.description}</p>
                          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between text-sm font-medium">
                            <span className="flex items-center text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                              <Clock size={14} className="mr-1.5 opacity-70"/> {s.duration_minutes} min
                            </span>
                            <span className="text-lg text-brand-600 dark:text-brand-400">${s.price}</span>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
                <div className="mt-10 flex justify-end">
                  <button className="btn-primary" disabled={!selectedService} onClick={handleNext}>Continue to Date</button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: DATE & TIME */}
            {step === 2 && (
              <motion.div key="step2" variants={stepVariants} initial="hidden" animate="visible" exit="exit">
                 <div className="flex items-center gap-4 mb-6">
                  <button onClick={() => setStep(1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-xl font-bold flex items-center gap-2 text-gray-800 dark:text-gray-100">
                    <span className="bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-2 rounded-lg"><CalendarDays size={20}/></span> Select Date & Time
                  </h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Interactive Date Picker */}
                  <div className="bg-white dark:bg-gray-800 p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                       <button onClick={prevMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"><ChevronLeft size={20}/></button>
                       <h4 className="font-bold text-lg dark:text-white tracking-wide">{format(currentMonth, 'MMMM yyyy')}</h4>
                       <button onClick={nextMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"><ChevronRight size={20}/></button>
                    </div>
                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 mb-2">
                       {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => <div key={d}>{d}</div>)}
                    </div>
                    {renderCalendar()}
                    <div className="mt-4 flex gap-4 text-xs text-gray-500 justify-center">
                       <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand-600"></span> Selected</span>
                       <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300"></span> Unavailable</span>
                    </div>
                  </div>

                  {/* Time Slots Selection */}
                  <div>
                    {selectedDate ? (
                        <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="h-full flex flex-col">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 h-6">Available Slots on {format(parseISO(selectedDate), 'MMM do')}</label>
                        {loadingSlots ? (
                            <div className="flex-1 flex justify-center items-center"><Loader2 className="animate-spin text-brand-500" size={32} /></div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 auto-rows-max h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            <AnimatePresence>
                                {timeSlots.map(ts => (
                                <motion.button 
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    key={ts.id}
                                    onClick={() => setSelectedTimeSlot(ts)}
                                    className={`py-3 px-2 border-2 rounded-xl text-sm font-bold transition-all shadow-sm
                                    ${selectedTimeSlot?.id === ts.id ? 'bg-brand-600 text-white border-brand-600 shadow-brand-500/30' : 'bg-white dark:bg-gray-800 border-gray-200 text-gray-700 hover:border-brand-300 hover:text-brand-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-brand-500'}`}
                                >
                                    {ts.start_time.substring(0, 5)}
                                </motion.button>
                                ))}
                            </AnimatePresence>
                            {timeSlots.length === 0 && (
                                <div className="col-span-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 p-4 rounded-xl flex items-center gap-3">
                                <Info size={20} className="shrink-0"/> <span className="text-sm font-medium">Fully booked on this date. Please select another day.</span>
                                </div>
                            )}
                            </div>
                        )}
                        </motion.div>
                    ) : (
                        <div className="h-full flex flex-col justify-center items-center text-gray-400 dark:text-gray-500 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-6 text-center">
                            <CalendarDays size={48} className="mb-4 opacity-50" />
                            <p>Select a date from the calendar to view available times.</p>
                        </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                  <button className="btn-primary px-8" disabled={!selectedTimeSlot} onClick={handleNext}>Continue to Details</button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: DETAILS */}
            {step === 3 && (
              <motion.div key="step3" variants={stepVariants} initial="hidden" animate="visible" exit="exit">
                <div className="flex items-center gap-4 mb-8">
                  <button onClick={() => setStep(2)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Your Information</h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 max-w-lg mx-auto">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                    <input type="text" className={`w-full border-2 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 transition-all ${errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700 focus:border-brand-500 focus:ring-brand-500 bg-white dark:bg-gray-800'}`} value={details.name} onChange={e => { setDetails({...details, name: e.target.value}); setErrors({...errors, name: ''}); }} placeholder="Jane Doe" />
                    {errors.name && <p className="text-red-500 text-xs font-semibold mt-1 flex items-center gap-1"><Info size={12}/>{errors.name}</p>}
                  </div>
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                    <input type="email" className={`w-full border-2 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 transition-all ${errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700 focus:border-brand-500 focus:ring-brand-500 bg-white dark:bg-gray-800'}`} value={details.email} onChange={e => { setDetails({...details, email: e.target.value}); setErrors({...errors, email: ''}); }} placeholder="jane@example.com" />
                    {errors.email && <p className="text-red-500 text-xs font-semibold mt-1 flex items-center gap-1"><Info size={12}/>{errors.email}</p>}
                  </div>
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                    <input type="tel" className={`w-full border-2 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 transition-all ${errors.phone ? 'border-red-400 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700 focus:border-brand-500 focus:ring-brand-500 bg-white dark:bg-gray-800'}`} value={details.phone} onChange={e => { setDetails({...details, phone: e.target.value}); setErrors({...errors, phone: ''}); }} placeholder="+1 (555) 000-0000" />
                    {errors.phone && <p className="text-red-500 text-xs font-semibold mt-1 flex items-center gap-1"><Info size={12}/>{errors.phone}</p>}
                  </div>

                  <div className="mt-10 pt-4 flex justify-end">
                    <button type="submit" className="btn-primary w-full sm:w-auto h-12 px-8 flex justify-center items-center shadow-lg shadow-brand-500/20" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Complete Reservation'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* STEP 4: SUCCESS */}
            {step === 4 && (
              <motion.div key="step4" variants={stepVariants} initial="hidden" animate="visible" exit="exit" className="text-center py-12">
                <motion.div 
                  initial={{ scale: 0, rotate: -45 }} 
                  animate={{ scale: 1, rotate: 0 }} 
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="mx-auto w-28 h-28 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-green-500/30 mb-8"
                >
                  <CheckCircle size={56} />
                </motion.div>
                <h2 className="text-4xl font-extrabold mb-4 text-gray-900 dark:text-white tracking-tight">Booking Confirmed!</h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-md mx-auto mb-10 leading-relaxed">
                  Thank you, <span className="font-semibold text-gray-900 dark:text-white">{details.name}</span>.<br /> Your session for <span className="font-semibold text-brand-600 dark:text-brand-400">{selectedService?.name}</span> is set for <span className="font-semibold">{format(parseISO(selectedDate), 'MMMM do')}</span> at <span className="font-semibold">{selectedTimeSlot?.start_time.substring(0, 5)}</span>.
                </p>
                <button onClick={() => window.location.reload()} className="btn-outline border-2 px-8 py-3 rounded-full font-bold shadow-sm">
                  Book Another Session
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Summary Sidebar */}
      {(step === 2 || step === 3) && selectedService && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="w-full lg:w-80 flex-shrink-0 order-1 lg:order-2"
        >
          <div className="sticky top-28 bg-gray-900 dark:bg-gray-800 text-white rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
            <div className="p-8">
              <h3 className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-6 flex items-center gap-2">Booking Summary</h3>
              
              <div className="space-y-6">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Service</p>
                  <p className="font-bold text-xl">{selectedService.name}</p>
                </div>
                
                {selectedDate && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <p className="text-gray-400 text-sm mb-1">Date & Time</p>
                    <p className="font-semibold text-brand-400">
                       {format(parseISO(selectedDate), 'EEEE, MMMM do')}
                    </p>
                    {selectedTimeSlot && (
                      <p className="font-bold mt-2 bg-white/10 text-white inline-block px-3 py-1.5 rounded-lg text-sm border border-white/5">
                        {selectedTimeSlot.start_time.substring(0, 5)} - {selectedTimeSlot.end_time.substring(0, 5)}
                      </p>
                    )}
                  </motion.div>
                )}
                
                <div className="pt-6 mt-6 border-t border-gray-700/50">
                   <div className="flex justify-between items-end">
                     <p className="text-gray-400 text-sm">Total Due</p>
                     <p className="text-4xl font-extrabold text-white">${selectedService.price}</p>
                   </div>
                </div>
              </div>
            </div>
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
          </div>
        </motion.div>
      )}
    </div>
  );
}
