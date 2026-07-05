'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTodoStore } from '@/store/todoStore';
import { Todo } from '@/types/todo';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  title: z.string().min(1, '제목을 입력해 주세요').max(100),
  description: z.string().max(500).optional(),
  priority: z.enum(['high', 'medium', 'low']),
  category: z.string().max(30).optional(),
  dueDate: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EditTodoModalProps {
  todo: Todo;
  open: boolean;
  onClose: () => void;
}

export default function EditTodoModal({ todo, open, onClose }: EditTodoModalProps) {
  const updateTodo = useTodoStore((state) => state.updateTodo);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority,
      category: todo.category || '',
      dueDate: todo.dueDate || '',
    },
  });

  const priority = watch('priority');

  const onSubmit = (data: FormValues) => {
    updateTodo(todo.id, {
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      category: data.category || '일반',
      dueDate: data.dueDate || undefined,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-violet-700">할 일 수정</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-gray-700">제목</Label>
            <Input
              {...register('title')}
              className="mt-1 border-gray-200 focus:border-violet-400"
            />
            {errors.title && (
              <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700">설명</Label>
            <Textarea
              {...register('description')}
              rows={3}
              className="mt-1 resize-none border-gray-200 focus:border-violet-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-sm font-medium text-gray-700">우선순위</Label>
              <Select
                value={priority}
                onValueChange={(value) => setValue('priority', value as 'high' | 'medium' | 'low')}
              >
                <SelectTrigger className="mt-1 border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">높음</SelectItem>
                  <SelectItem value="medium">보통</SelectItem>
                  <SelectItem value="low">낮음</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">카테고리</Label>
              <Input
                {...register('category')}
                className="mt-1 border-gray-200 focus:border-violet-400"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-700">마감일</Label>
              <Input
                {...register('dueDate')}
                type="date"
                className="mt-1 border-gray-200 focus:border-violet-400"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              취소
            </Button>
            <Button type="submit" className="bg-violet-600 hover:bg-violet-700">
              저장
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
