import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db, auth } from './firebase';

export type ActivityType = 'contract' | 'employee' | 'cv' | 'invoice';

export interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  message: string;
  timestamp: any;
}

export const logActivity = async (type: ActivityType, message: string) => {
  const user = auth?.currentUser;
  if (!user) return;
  
  try {
    await addDoc(collection(db, 'activities'), {
      userId: user.uid,
      type,
      message,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

export const subscribeToActivities = (userId: string, callback: (activities: Activity[]) => void) => {
  const q = query(
    collection(db, 'activities'),
    where('userId', '==', userId),
    orderBy('timestamp', 'desc'),
    limit(5)
  );

  return onSnapshot(q, (snapshot) => {
    const activities: Activity[] = [];
    snapshot.forEach(doc => {
      activities.push({ id: doc.id, ...doc.data() } as Activity);
    });
    callback(activities);
  });
};
