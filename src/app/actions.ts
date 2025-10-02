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


    // Simulate sending email
    console.log('--- Sending Email ---');
    console.log('To: thysidd@gmail.com');
    console.log('Subject: New Secret Message from STUDYNote');
    console.log('Body:', message);
    console.log('--- Email Sent (Simulated) ---');

    return {
      success: true,
      message: 'Your secret message has been securely sent!',
      messageId: docRef.id,
      timestamp: new Date().toLocaleDateString(),
    };
  } catch (error) {
    console.error('Error processing message:', error);
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again.',
    };
  }
}
