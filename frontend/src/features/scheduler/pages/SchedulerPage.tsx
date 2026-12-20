import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarClock, Plus, Trash2, Clock, Play, Square, RefreshCw } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Spinner, EmptyState } from '../../../components/ui/Spinner';
import { topicService } from '../../topics/services/topic.service';
import { schedulerService } from '../services/scheduler.service';
import { useAuth } from '../../../context/AuthContext';
import type { Topic } from '../../../types';
import type { TopicSchedule } from '../../../types';
import { Link, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../../../lib/api';

const schema = z.object({
  topicId: z.string().min(1, 'Please select a topic'),
  schedule_option: z.enum(["daily", "every_2_days", "weekly", "weekdays"]),
  time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Valid time required (HH:MM)'),
});

type FormValues = z.infer<typeof schema>;

const SCHEDULE_LABELS: Record<string, string> = {
  daily: 'Daily',
  every_2_days: 'Every 2 Days',
  weekly: 'Weekly',
  weekdays: 'Weekdays'
};

export function SchedulerPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [schedules, setSchedules] = useState<TopicSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      schedule_option: 'daily',
      time: '09:00',
    }
  });

  useEffect(() => {
    fetchData();
  }, [searchParams]);

  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      const [topicsData, schedulesData] = await Promise.all([
        topicService.getTopics(),
        schedulerService.getSchedules(),
      ]);
      setTopics(topicsData);
      setSchedules(schedulesData);

      // Pre-select if param exists
      const topicIdParam = searchParams.get('topicId');
      if (topicIdParam && topicsData.some(t => t.id === topicIdParam)) {
        reset({
          topicId: topicIdParam,
          schedule_option: 'daily',
          time: '09:00'
        });
      }
    } catch (error) {
      console.error("Fetch error", error);
      toast(extractErrorMessage(error, 'Failed to load data'), 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const [hourStr, minuteStr] = data.time.split(':');
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minuteStr, 10);

      await schedulerService.createSchedule({
        topicId: data.topicId,
        schedule_option: data.schedule_option,
        hour,
        minute
      });

      const topicDetails = topics.find(t => t.id === data.topicId);

      const newSchedule: TopicSchedule = {
        id: data.topicId,
        topicId: data.topicId,
        topicName: topicDetails?.topic_name || 'Unknown Topic',
        schedule_option: data.schedule_option,
        time: data.time,
        hour, 
        minute,
        isActive: true,
      };

      setSchedules(prev => {
        const existingRemoved = prev.filter(s => s.topicId !== data.topicId);
        return [...existingRemoved, newSchedule];
      });

      reset({
        schedule_option: 'daily',
        time: '09:00',
      });
      toast('Schedule created successfully', 'success');
    } catch (error) {
      console.error("Create schedule error", error);
      toast(extractErrorMessage(error, 'Failed to create schedule'), 'error');
    }
  };

  const handleToggle = async (topicId: string, currentState: boolean, schedule?: TopicSchedule) => {
    setTogglingId(topicId);
    try {
      const newActiveState = !currentState;
      await schedulerService.toggleSchedule(topicId, newActiveState, schedule);
      setSchedules(prev => prev.map(s => s.topicId === topicId ? { ...s, isActive: newActiveState } : s));
      toast(currentState ? 'Schedule paused' : 'Schedule resumed', 'success');
    } catch (error) {
       toast(extractErrorMessage(error, 'Failed to toggle schedule'), 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (topicId: string) => {
    setDeletingId(topicId);
    try {
      await schedulerService.deleteSchedule(topicId);
      setSchedules(prev => prev.filter(s => s.topicId !== topicId));
      toast('Schedule deleted', 'success');
    } catch (error) {
      toast(extractErrorMessage(error, 'Failed to delete schedule'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="animate-fade-in flex items-start justify-between">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">Scheduler</h1>
          <p className="text-xs sm:text-sm text-text-muted">Automate when topics generate and publish posts.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={fetchData} isLoading={isRefreshing} className="shrink-0 group">
          {!isRefreshing && <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />}
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* Add Form */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        {(!user?.isLinkedInConnected || !user?.hasApiKeys) ? (
          <div className="bg-bg-surface border border-accent-amber/30 rounded-xl p-5 mb-5 space-y-3">
            <h2 className="text-sm font-semibold text-text-primary mb-2">Setup Required</h2>
            <p className="text-xs sm:text-sm text-text-muted mb-4">
              Before you can schedule posts, you need to connect your LinkedIn account and configure your AI API keys.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {!user?.isLinkedInConnected && (
                <Link to="/dashboard/settings" className="text-xs font-medium text-accent-blue-bright hover:underline bg-accent-blue/10 px-3 py-1.5 rounded-lg border border-accent-blue/20">Connect LinkedIn →</Link>
              )}
              {!user?.hasApiKeys && (
                <Link to="/dashboard/keys" className="text-xs font-medium text-accent-blue-bright hover:underline bg-accent-blue/10 px-3 py-1.5 rounded-lg border border-accent-blue/20">Configure API Keys →</Link>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 space-y-4 sm:space-y-5">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">New Schedule</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-b border-border-subtle pb-4 sm:pb-5">
              {/* Topic Select */}
              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs sm:text-sm font-medium text-text-primary">Target Topic</label>
                <select
                  {...register('topicId')}
                  className="flex h-10 w-full items-center justify-between rounded-lg border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue/50 focus:border-accent-blue/50 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                >
                  <option value="">Select a topic...</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>{t.topic_name}</option>
                  ))}
                </select>
                {errors.topicId && <p className="text-[11px] sm:text-xs text-accent-red mt-1">{errors.topicId.message}</p>}
              </div>

              {/* Schedule Option Select */}
              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs sm:text-sm font-medium text-text-primary">Frequency</label>
                <select
                   {...register('schedule_option')}
                   className="flex h-10 w-full items-center justify-between rounded-lg border border-border-subtle bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue/50 focus:border-accent-blue/50 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                >
                  <option value="daily">Daily</option>
                  <option value="every_2_days">Every 2 Days</option>
                  <option value="weekdays">Weekdays (Mon-Fri)</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              {/* Time Select */}
              <div className="space-y-1.5 w-full sm:w-32 shrink-0">
                 <label className="text-xs sm:text-sm font-medium text-text-primary">Time (24h)</label>
                 <div className="relative">
                   <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                   <Input 
                     type="time" 
                     className="pl-9 w-full" 
                     {...register('time')} 
                     error={errors.time?.message}
                   />
                 </div>
                 {errors.time && <p className="text-[10px] text-accent-red leading-tight">{errors.time.message}</p>}
              </div>

              <div className="flex-1 min-w-0" />
            </div>

            <div className="pt-1 sm:pt-2 flex justify-end">
               <Button type="submit" isLoading={isSubmitting} disabled={isLoading || topics.length === 0} className="w-full sm:w-auto">
                  <Plus className="w-4 h-4" />
                  Add Schedule
                </Button>
            </div>
          </form>
        )}
      </div>


      {/* Schedules List */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
         <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">
            Active Schedules
            {schedules?.length > 0 && (
              <span className="ml-2 text-[10px] sm:text-xs font-normal text-text-muted bg-bg-overlay border border-border-subtle px-2 py-0.5 rounded-full">
                {schedules.length}
              </span>
            )}
          </h2>
        </div>

        {isLoading  ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="md" className="text-accent-blue/40" />
          </div>
        ) : schedules?.length === 0 ? (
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
              const isPaused = !schedule.isActive;
              return (
                <div
                  key={schedule.id}
                  className={`group flex flex-col sm:flex-row sm:items-center p-3 sm:p-4 border rounded-xl transition-all duration-150 ${
                    isPaused 
                      ? 'bg-bg-base border-border-subtle opacity-75' 
                      : 'bg-bg-surface border-border-subtle hover:border-border-default'
                  }`}
                >
                  {/* Top row: icon + info */}
                  <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                       isPaused ? 'bg-bg-overlay border-border-subtle text-text-muted' : 'bg-accent-emerald/10 border-accent-emerald/20 text-accent-emerald'
                    }`}>
                      <CalendarClock className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold truncate ${isPaused ? 'text-text-secondary' : 'text-text-primary'}`}>
                        {schedule.topicName}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <span className="text-[11px] sm:text-xs text-text-muted">
                          {SCHEDULE_LABELS[schedule.schedule_option] || schedule.schedule_option}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] sm:text-sm font-medium bg-bg-base border border-border-subtle px-2 py-0.5 rounded-md text-text-secondary">
                          <Clock className="w-3 h-3 text-text-muted" />
                          {`${String(schedule.hour).padStart(2, '0')}:${String(schedule.minute).padStart(2, '0')}`}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-3 sm:mt-0 sm:ml-4 self-end sm:self-center">
                     <button
                        onClick={() => handleToggle(schedule.topicId, schedule.isActive, schedule)}
                        disabled={togglingId === schedule.topicId}
                        title={schedule.isActive ? "Pause schedule" : "Resume schedule"}
                        className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg transition-all duration-150 border disabled:opacity-50 ${
                          schedule.isActive 
                           ? 'text-accent-amber border-border-subtle hover:bg-accent-amber/10 hover:border-accent-amber/20' 
                           : 'text-accent-emerald border-border-subtle hover:bg-accent-emerald/10 hover:border-accent-emerald/20'
                        }`}
                      >
                         {togglingId === schedule.topicId 
                            ? <Spinner size="sm" />
                            : schedule.isActive ? <Square className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" /> : <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                         }
                      </button>

                    <button
                      onClick={() => handleDelete(schedule.topicId)}
                      disabled={deletingId === schedule.topicId}
                      title="Delete schedule"
                      className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg text-text-dim border border-transparent hover:text-accent-red hover:bg-accent-red/10 hover:border-accent-red/20 transition-all duration-150 disabled:opacity-50"
                    >
                      {deletingId === schedule.topicId
                        ? <Spinner size="sm" />
                        : <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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
