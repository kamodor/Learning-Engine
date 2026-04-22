import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isConfigValid } from '../firebase';

export interface FeedbackData {
  nodeId: string;
  rating: 'up' | 'down';
  comment?: string;
  output: string;
  input: string;
}

export async function submitFeedback(data: FeedbackData) {
  if (!isConfigValid) {
    console.warn('Firebase config invalid. Feedback not submitted.', data);
    return;
  }
  
  try {
    const feedbackRef = collection(db, 'engine_feedback');
    await addDoc(feedbackRef, {
      ...data,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Failed to submit feedback:', error);
    throw error;
  }
}
