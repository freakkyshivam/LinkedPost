import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarClock, Plus, Trash2, Clock, CalendarIcon, Play, Square } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner, EmptyState } from '../components/ui/Spinner';
import { topicService } from '../services/topicService';
import { schedulerService } from '../services/schedulerService';
import type { Topic } from '../types';
import type { TopicSchedule } from '../types';

const schema = z.object({
  topicId: z.string().min(1, 'Please select a topic'),
  frequency: z.enum(['daily', 'weekly', 'custom']),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Valid time required (HH:MM)'),
  daysOfWeek: z.array(z.number()).optional(),
}).refine(
  (data) => {
    if ((data.frequency === 'weekly' || data.frequency === 'custom') && (!data.daysOfWeek || data.daysOfWeek.length === 0)) {
      return false;
    }
    return true;
  },
  {
    message: 'Please select at least one day',
    path: ['daysOfWeek']
  }
);

type FormValues = z.infer<typeof schema>;

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

export function SchedulerPage() {
  const { toast } = useToast();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [schedules, setSchedules] = useState<TopicSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      frequency: 'daily',
      time: '09:00',
      daysOfWeek: [],
    }
  });

  const frequency = watch('frequency');
  const selectedDays = watch('daysOfWeek') || [];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [topicsData, schedulesData] = await Promise.all([
        topicService.getTopics(),
        schedulerService.getSchedules(),
      ]);
      setTopics(topicsData);
      setSchedules(schedulesData);
    } catch (error) {
      console.error("Fetch error", error);
      toast('Failed to load data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const newSchedule = await schedulerService.createSchedule({
        topicId: data.topicId,
        frequency: data.frequency,
        time: data.time,
        daysOfWeek: data.frequency !== 'daily' ? data.daysOfWeek : undefined,
      });

      setSchedules(prev => [...prev, newSchedule]);
      reset({
        frequency: 'daily',
        time: '09:00',
        daysOfWeek: [],
      });
      toast('Schedule created successfully', 'success');
    } catch (error) {
      console.error("Create schedule error", error);
      toast('Failed to create schedule', 'error');
    }
  };

  const handleToggle = async (id: string, currentState: boolean) => {
    setTogglingId(id);
    try {
      await schedulerService.toggleSchedule(id, !currentState);
      setSchedules(prev => prev.map(s => s.id === id ? { ...s, isActive: !currentState } : s));
      toast(currentState ? 'Schedule paused' : 'Schedule resumed', 'success');
    } catch (error) {
       toast('Failed to toggle schedule', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await schedulerService.deleteSchedule(id);
      setSchedules(prev => prev.filter(s => s.id !== id));
      toast('Schedule deleted', 'success');
    } catch (error) {
      toast('Failed to delete schedule', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      setValue('daysOfWeek', selectedDays.filter(d => d !== day), { shouldValidate: true });
    } else {
      setValue('daysOfWeek', [...selectedDays, day].sort(), { shouldValidate: true });
    }
  };

  const formatDays = (days?: number[]) => {
    if (!days || days.length === 0) return '';
    if (days.length === 7) return 'Every day';
    return days.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ');
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-xl font-bold text-text-primary mb-1">Scheduler</h1>
        <p className="text-sm text-text-muted">Automate when topics generate and publish posts.</p>
      </div>

      {/* Add Form */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-bg-surface border border-border-subtle rounded-xl p-5 space-y-5">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">New Schedule</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-border-subtle pb-5">
            {/* Topic Select */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-sm font-medium text-text-primary">Target Topic</label>
              <select
                {...register('topicId')}
                className="w-full flex h-10 w-full items-center justify-between rounded-lg border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue/50 focus:border-accent-blue/50 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
              >
                <option value="">Select a topic...</option>
                {topics.map(t => (
                  <option key={t.id} value={t.id}>{t.topic_name}</option>
                ))}
              </select>
              {errors.topicId && <p className="text-xs text-accent-red mt-1">{errors.topicId.message}</p>}
            </div>

            {/* Frequency Select */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-sm font-medium text-text-primary">Frequency</label>
              <select
                 {...register('frequency')}
                 className="w-full flex h-10 w-full items-center justify-between rounded-lg border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue/50 focus:border-accent-blue/50 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly / Custom Days</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4">
            {/* Time Select */}
            <div className="space-y-1.5 w-32 shrink-0">
               <label className="text-sm font-medium text-text-primary">Time (24h)</label>
               <div className="relative">
                 <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                 <Input 
                   type="time" 
                   className="pl-9 w-full" 
                   {...register('time')} 
                   error={errors.time?.message ? '' : undefined}
                 />
               </div>
               {errors.time && <p className="text-[10px] text-accent-red leading-tight">{errors.time.message}</p>}
            </div>

            {/* Days Selection (if weekly/custom) */}
            {frequency !== 'daily' && (
              <div className="space-y-1.5 flex-1 min-w-0">
                 <label className="text-sm font-medium text-text-primary">Days of Week</label>
                 <div className="flex gap-2 flex-wrap">
                   {DAYS_OF_WEEK.map(day => {
                     const isSelected = selectedDays.includes(day.value);
                     return (
                       <button
                         key={day.value}
                         type="button"
                         onClick={() => toggleDay(day.value)}
                         className={`h-10 px-3 md:px-4 rounded-lg text-sm font-medium transition-colors border ${
                           isSelected 
                             ? 'bg-accent-blue/10 text-accent-blue-bright border-accent-blue/30' 
                             : 'bg-bg-base text-text-muted border-border-subtle hover:border-border-default hover:text-text-secondary'
                         }`}
                       >
                         {day.label}
                       </button>
                     );
                   })}
                 </div>
                 {errors.daysOfWeek && <p className="text-xs text-accent-red mt-1">{errors.daysOfWeek.message}</p>}
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
             <Button type="submit" isLoading={isSubmitting} disabled={isLoading || topics.length === 0}>
                <Plus className="w-4 h-4" />
                Add Schedule
              </Button>
          </div>
        </form>
      </div>

      {/* Schedules List */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
         <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-text-secondary">
            Active Schedules
            {schedules.length > 0 && (
              <span className="ml-2 text-xs font-normal text-text-muted bg-bg-overlay border border-border-subtle px-2 py-0.5 rounded-full">
                {schedules.length}
              </span>
            )}
          </h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="md" className="text-accent-blue/40" />
          </div>
        ) : schedules.length === 0 ? (
          <div className="bg-bg-surface border border-border-subtle rounded-xl">
            <EmptyState
              icon={<CalendarClock className="w-6 h-6" />}
              title="No schedules yet"
              description="Create a schedule to automatically start generating posts for your topics."
            />
          </div>
        ) : (
          <div className="grid gap-3">
            {schedules.map(schedule => {
              const isPused = !schedule.isActive;
              return (
                <div
                  key={schedule.id}
                  className={`group flex items-center p-4 border rounded-xl transition-all duration-150 ${
                    isPused 
                      ? 'bg-bg-base border-border-subtle opacity-75' 
                      : 'bg-bg-surface border-border-subtle hover:border-border-default'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border mr-4 ${
                     isPused ? 'bg-bg-overlay border-border-subtle text-text-muted' : 'bg-accent-emerald/10 border-accent-emerald/20 text-accent-emerald'
                  }`}>
                    <CalendarClock className="w-4.5 h-4.5" />
                  </div>

                  <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                       <p className={`text-sm font-semibold truncate ${isPused ? 'text-text-secondary' : 'text-text-primary'}`}>
                         {schedule.topicName}
                       </p>
                       <div className="flex items-center gap-1.5 text-xs text-text-muted mt-1">
                         <span className="capitalize">{schedule.frequency}</span>
                         {schedule.frequency !== 'daily' && (
                           <>
                             <span>•</span>
                             <span className="truncate">{formatDays(schedule.daysOfWeek)}</span>
                           </>
                         )}
                       </div>
                     </div>
                     <div className="sm:flex sm:items-center">
                        <div className="flex items-center gap-1.5 text-sm font-medium bg-bg-base border border-border-subtle px-2.5 py-1 rounded-md text-text-secondary inline-flex">
                          <Clock className="w-3.5 h-3.5 text-text-muted" />
                          {schedule.time}
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                     <button
                        onClick={() => handleToggle(schedule.id, schedule.isActive)}
                        disabled={togglingId === schedule.id}
                        title={schedule.isActive ? "Pause schedule" : "Resume schedule"}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-150 border disabled:opacity-50 ${
                          schedule.isActive 
                           ? 'text-accent-amber border-border-subtle hover:bg-accent-amber/10 hover:border-accent-amber/20' 
                           : 'text-accent-emerald border-border-subtle hover:bg-accent-emerald/10 hover:border-accent-emerald/20'
                        }`}
                      >
                         {togglingId === schedule.id 
                            ? <Spinner size="sm" />
                            : schedule.isActive ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />
                         }
                      </button>

                    <button
                      onClick={() => handleDelete(schedule.id)}
                      disabled={deletingId === schedule.id}
                      title="Delete schedule"
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-text-dim border border-transparent hover:text-accent-red hover:bg-accent-red/10 hover:border-accent-red/20 transition-all duration-150 disabled:opacity-50"
                    >
                      {deletingId === schedule.id
                        ? <Spinner size="sm" />
                        : <Trash2 className="w-4 h-4" />
                      }
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
