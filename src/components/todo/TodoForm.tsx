'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useTodoStore } from '@/store/todoStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  title: z.string().min(1, '할 일 제목을 입력해 주세요').max(100, '제목은 100자 이내로 입력해 주세요'),
  description: z.string().max(500, '설명은 500자 이내로 입력해 주세요').optional(),
  priority: z.enum(['high', 'medium', 'low']),
  category: z.string().max(30, '카테고리는 30자 이내로 입력해 주세요').optional(),
  dueDate: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function TodoForm() {
  const [isExpanded, setIsExpanded] = useState(false);
  const addTodo = useTodoStore((state) => state.addTodo);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      priority: 'medium',
      category: '',
      description: '',
      dueDate: '',
    },
  });

  const priority = watch('priority');

  const onSubmit = (data: FormValues) => {
    addTodo({
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      category: data.category || '일반',
      dueDate: data.dueDate || undefined,
    });
    reset();
    setIsExpanded(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
      {/* 기본 입력 */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 relative">
          <Input
            {...register('title')}
            placeholder="새로운 할 일을 추가하세요..."
            className="border-0 shadow-none focus-visible:ring-0 text-base placeholder:text-gray-400 px-0"
            onFocus={() => setIsExpanded(true)}
          />
          {errors.title && (
            <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            'p-1 text-gray-400 hover:text-violet-600 transition-all duration-200',
            isExpanded && 'rotate-180'
          )}
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <Button
          type="submit"
          size="sm"
          className="bg-violet-600 hover:bg-violet-700 text-white gap-1"
        >
          <Plus className="w-4 h-4" />
          추가
        </Button>
      </div>

      {/* 상세 옵션 */}
      {isExpanded && (
        <div className="border-t border-gray-100 p-4 pt-3 space-y-3 bg-gray-50/50">
          <div>
            <Label className="text-xs text-gray-500 mb-1 block">설명 (선택)</Label>
            <Textarea
              {...register('description')}
              placeholder="세부 내용을 입력하세요..."
              rows={2}
              className="resize-none text-sm border-gray-200 focus:border-violet-400 bg-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-gray-500 mb-1 block">우선순위</Label>
              <Select
                value={priority}
                onValueChange={(value) => setValue('priority', value as 'high' | 'medium' | 'low')}
              >
                <SelectTrigger className="h-8 text-sm border-gray-200 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                      높음
                    </span>
                  </SelectItem>
                  <SelectItem value="medium">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                      보통
                    </span>
                  </SelectItem>
                  <SelectItem value="low">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                      낮음
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs text-gray-500 mb-1 block">카테고리</Label>
              <Input
                {...register('category')}
                placeholder="예: 업무, 개인"
                className="h-8 text-sm border-gray-200 bg-white"
              />
            </div>

            <div>
              <Label className="text-xs text-gray-500 mb-1 block">마감일</Label>
              <Input
                {...register('dueDate')}
                type="date"
                className="h-8 text-sm border-gray-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
