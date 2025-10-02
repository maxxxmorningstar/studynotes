'use server';

import * as z from 'zod';
import { filterPotentialSpam } from '@/ai/flows/filter-potential-spam';
import {addDocumentNonBlocking} from "@/firebase/non-blocking-updates";
import {collection, getFirestore} from "firebase/firestore";
import {getSdks} from "@/firebase";

const formSchema = z.object({
  message: z.string(),
});

type FormState = {
  success: boolean;
  message: string;
  messageId?: string;
  timestamp?: string;
};

export async function sendMessage(values: z.infer<typeof formSchema>): Promise<FormState> {
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid input.',
    };
  }

  const { message } = validatedFields.data;

  try {
    const spamCheck = await filterPotentialSpam({ message });

    if (spamCheck.isSpam) {
      return {
        success: false,
        message: 'Message identified as potential spam. Transmission blocked.',
      };
    }

    const { firestore } = getSdks(undefined as any);
    const docRef = await addDocumentNonBlocking(collection(firestore, "secret_messages"), {
        message: message,
        isSpam: spamCheck.isSpam,
        timestamp: new Date().toISOString(),
    });

    const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    const emailResult = await emailResponse.json();

    if (!emailResponse.ok) {
        throw new Error(emailResult.error || 'Failed to send email.');
    }

    return {
      success: true,
      message: 'Your secret message has been securely sent!',
      messageId: docRef.id,
      timestamp: new Date().toLocaleDateString(),
    };
  } catch (error) {
    console.error('Error processing message:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.';
    return {
      success: false,
      message: errorMessage,
    };
  }
}
