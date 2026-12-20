import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Hash, Tag, RefreshCw, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { topicService } from '../services/topic.service';
import { useToast } from '../../../context/ToastContext';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Spinner, EmptyState } from '../../../components/ui/Spinner';
import type { Topic } from '../../../types';
import { extractErrorMessage } from '../../../lib/api';
 

const schema = z.object({
  name: z.string().min(2, 'Topic must be at least 2 characters').max(80, 'Too long'),
  expiry_till: z.number({ invalid_type_error: 'Please enter number of days' })
    .min(1, 'Minimum 1 day')
    .max(365, 'Maximum 365 days'),
});

type FormValues = z.infer<typeof schema>;

export function TopicsPage() {
  const { toast } = useToast();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    setIsRefreshing(true);
    try {
      const data = await topicService.getTopics();
      setTopics(data);
    } catch(error) {
      console.error("Topics fetch error", error);
      toast(extractErrorMessage(error, 'Failed to load topics'), 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      await topicService.createTopic({
         topic_name : data.name,
        expiry_till : data.expiry_till
      })
      
      reset();
      toast('Topic added successfully', 'success');
      await loadTopics();
    } catch(error) {
      console.error("Topic add error ", error);
      toast(extractErrorMessage(error, 'Failed to add topic'), 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      await topicService.deleteTopic(id);
      setTopics(prev => prev.filter(t => t.id !== id));
      toast(`"${name}" removed`, 'success');
    } catch (err) {
      toast(extractErrorMessage(err, `Failed to remove "${name}"`), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const topicColors = [
    'bg-accent-blue/10 text-accent-blue-bright border-accent-blue/20',
    'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20',
    'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
    'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
    'bg-purple-500/10 text-purple-400 border-purple-500/20',
  ];

  return (
    <div className="max-w-3xl space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="animate-fade-in flex items-start justify-between">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-text-primary mb-1">Topics</h1>
          <p className="text-xs sm:text-sm text-text-muted">Define content categories for your AI-generated posts.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={loadTopics} isLoading={isRefreshing} className="shrink-0 group">
          {!isRefreshing && <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />}
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {/* Add form */}
     <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
  <form onSubmit={handleSubmit(onSubmit)} className="bg-bg-surface border border-border-subtle rounded-xl p-4 sm:p-5">
    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3 sm:mb-4">Add New Topic</p>
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <Input
          placeholder="e.g. AI & Machine Learning, Leadership Tips..."
          error={errors.name?.message}
          {...register('name')}
        />
      </div>

      {/* Days input */}
      <div className="w-full sm:w-36">
        <Input
          type="number"
          min={1}
          max={365}
          placeholder="Days active"
          error={errors.expiry_till?.message}
          {...register('expiry_till', {
            valueAsNumber: true,
            min: { value: 1, message: 'Min 1 day' },
            max: { value: 365, message: 'Max 365 days' },
          })}
        />
      </div>

      <Button type="submit" isLoading={isSubmitting} className="shrink-0 w-full sm:w-auto">
        <Plus className="w-4 h-4" />
        Add
      </Button>
    </div>

    {/* Helper text */}
    <p className="text-[11px] sm:text-xs text-text-secondary mt-2">
      Posts for this topic will be generated for the next{' '}
      <span className="text-text-primary font-medium">
        {watch('expiry_till') ? `${watch('expiry_till')} day(s)` : 'N days'}
      </span>{' '}
      from today.
    </p>
  </form>
</div>

      {/* Topics list */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-sm font-semibold text-text-secondary">
            Your Topics
            {topics.length > 0 && (
              <span className="ml-2 text-[10px] sm:text-xs font-normal text-text-muted bg-bg-overlay border border-border-subtle px-2 py-0.5 rounded-full">
                {topics.length}
              </span>
            )}
          </h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner size="md" className="text-accent-blue/40" />
          </div>
        ) : topics.length === 0 ? (
          <div className="bg-bg-surface border border-border-subtle rounded-xl">
            <EmptyState
              icon={<Tag className="w-6 h-6" />}
              title="No topics yet"
              description="Add your first topic to start generating LinkedIn posts automatically."
            />
          </div>
        ) : (
          <div className="grid gap-2">
            {topics.map((topic, i) => {
              const colorClass = topicColors[i % topicColors.length];
              const expired = isTopicExpired(topic.expiry_till);
              return (
                <div
                  key={topic.id}
                  className={`group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-bg-surface border rounded-xl transition-all duration-150 ${
                    expired
                      ? 'border-dashed border-border-subtle opacity-70 hover:opacity-95 hover:border-accent-amber/40 bg-bg-surface/50'
                      : 'border-border-subtle hover:border-border-default'
                  }`}
                >
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    expired 
                      ? 'bg-bg-overlay border-border-subtle text-text-muted' 
                      : colorClass
                  }`}>
                    <Hash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-xs sm:text-sm font-medium truncate ${expired ? 'text-text-secondary line-through' : 'text-text-primary'}`}>
                        {topic.topic_name}
                      </p>
                      {expired && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium border bg-accent-amber/10 text-accent-amber border-accent-amber/20">
                          Expired
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] sm:text-xs text-text-muted mt-0.5">
                      {topic.post_count ?? 0} posts generated
                    </p>
                    <p className="text-[10px] sm:text-xs text-text-muted">
                      {expired ? 'Expired on ' : 'Expires on '}
                      {new Date(topic.expiry_till).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {/* Actions */}
                  <div className={`flex items-center gap-2 ${expired ? 'opacity-100' : 'sm:opacity-0 sm:group-hover:opacity-100'} transition-opacity`}>
                    <Link
                      to={`/dashboard/scheduler?topicId=${topic.id}`}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all duration-150 ${
                        expired
                          ? 'border-accent-amber/30 text-accent-amber bg-accent-amber/5 hover:bg-accent-amber/15'
                          : 'border-transparent text-text-dim hover:text-accent-blue-bright hover:bg-accent-blue/10 hover:border-accent-blue/20'
                      }`}
                      title="Schedule post for this topic"
                    >
                      <CalendarClock className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(topic.id, topic.topic_name)}
                      disabled={deletingId === topic.id}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-transparent text-text-dim hover:text-accent-red hover:bg-accent-red/10 hover:border-accent-red/20 transition-all duration-150 disabled:opacity-50"
                    >
                      {deletingId === topic.id
                        ? <Spinner size="sm" />
                        : <Trash2 className="w-3.5 h-3.5" />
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

function isTopicExpired(expiryDateStr: string): boolean {
  if (!expiryDateStr) return false;
  const expiry = new Date(expiryDateStr);
  const now = new Date();
  expiry.setHours(23, 59, 59, 999);
  return expiry.getTime() < now.getTime();
}
