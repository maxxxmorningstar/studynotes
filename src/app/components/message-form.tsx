'use client';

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
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';

const formSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty.').max(5000, 'Message cannot exceed 5000 characters.'),
});

export function MessageForm() {
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await sendMessage(values);

    if (result.success) {
      const docRef = await addDocumentNonBlocking(collection(firestore, "secret_messages"), {
          message: values.message,
          isSpam: result.isSpam,
          timestamp: new Date().toISOString(),
      });
      toast({
        title: 'Message Sent!',
        description: `ID: ${docRef.id} at ${new Date().toLocaleDateString()}`,
      });
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Failed to send',
        description: result.message || 'An unknown error occurred.',
      });
    }
  }

  return (
    <Card
      className={cn(
        'w-full max-w-lg shadow-2xl bg-transparent border-stone-800'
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
          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                'Save'
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
