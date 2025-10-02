import { MessageForm } from '@/app/components/message-form';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24">
      <MessageForm />
    </main>
  );
}
