'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { sendMessage } from '@/app/actions';

const formSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.').max(5000, 'Message cannot exceed 5000 characters.'),
});

export function MessageForm() {
  const { toast } = useToast();
  const [isMounted, setIsMounted] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setSuccessMessage(null);
    const result = await sendMessage(values);

    if (result.success) {
      setSuccessMessage('Message sent ✅');
      form.reset();
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } else {
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: result.message,
      });
    }
  }

  return (
    <Card
      className={cn(
        'w-full max-w-lg shadow-2xl transition-all duration-1000 ease-out opacity-0 translate-y-4 bg-transparent border-stone-800',
        isMounted && 'opacity-100 translate-y-0'
      )}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="pt-6">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Save your future study notes..."
                      className="h-64 resize"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex-col items-start">
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </Button>
            {successMessage && (
              <p className="mt-2 text-sm text-green-500 transition-opacity duration-300">
                {successMessage}
              </p>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
