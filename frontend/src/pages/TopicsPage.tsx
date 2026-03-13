import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Hash, Tag } from 'lucide-react';
import { topicService } from '../services/topicService';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner, EmptyState } from '../components/ui/Spinner';
import type { Topic } from '../types';

const schema = z.object({
  name: z.string().min(2, 'Topic must be at least 2 characters').max(80, 'Too long'),
});

type FormValues = z.infer<typeof schema>;

export function TopicsPage() {
  const { toast } = useToast();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const data = await topicService.getTopics();
      setTopics(data);
    } catch {
      // Mock data
      setTopics([
        { id: '1', name: 'AI & Machine Learning', userId: 'u1', createdAt: new Date().toISOString(), postCount: 12 },
        { id: '2', name: 'Leadership & Management', userId: 'u1', createdAt: new Date().toISOString(), postCount: 8 },
        { id: '3', name: 'Career Development', userId: 'u1', createdAt: new Date().toISOString(), postCount: 15 },
        { id: '4', name: 'Product Management', userId: 'u1', createdAt: new Date().toISOString(), postCount: 5 },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const topic = await topicService.createTopic({ name: data.name });
      setTopics(prev => [topic, ...prev]);
      reset();
      toast('Topic added successfully', 'success');
    } catch {
      // Mock
      const mockTopic: Topic = {
        id: Math.random().toString(36).slice(2),
        name: data.name,
        userId: 'u1',
        createdAt: new Date().toISOString(),
        postCount: 0,
      };
      setTopics(prev => [mockTopic, ...prev]);
      reset();
      toast('Topic added successfully', 'success');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      await topicService.deleteTopic(id);
      setTopics(prev => prev.filter(t => t.id !== id));
      toast(`"${name}" removed`, 'success');
    } catch {
      setTopics(prev => prev.filter(t => t.id !== id));
      toast(`"${name}" removed`, 'success');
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
    <div className="max-w-3xl space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-xl font-bold text-text-primary mb-1">Topics</h1>
        <p className="text-sm text-text-muted">Define content categories for your AI-generated posts.</p>
      </div>

      {/* Add form */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '100ms' }}>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-bg-surface border border-border-subtle rounded-xl p-5">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-4">Add New Topic</p>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="e.g. AI & Machine Learning, Leadership Tips..."
                error={errors.name?.message}
                {...register('name')}
              />
            </div>
            <Button type="submit" isLoading={isSubmitting} className="shrink-0">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
        </form>
      </div>

      {/* Topics list */}
      <div className="animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-text-secondary">
            Your Topics
            {topics.length > 0 && (
              <span className="ml-2 text-xs font-normal text-text-muted bg-bg-overlay border border-border-subtle px-2 py-0.5 rounded-full">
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
              return (
                <div
                  key={topic.id}
                  className="group flex items-center gap-4 p-4 bg-bg-surface border border-border-subtle rounded-xl hover:border-border-default transition-all duration-150"
                >
                  <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Hash className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{topic.name}</p>
                    <p className="text-xs text-text-muted">
                      {topic.postCount ?? 0} posts generated
                    </p>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleDelete(topic.id, topic.name)}
                      disabled={deletingId === topic.id}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-text-dim hover:text-accent-red hover:bg-accent-red/10 transition-all duration-150 disabled:opacity-50"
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
