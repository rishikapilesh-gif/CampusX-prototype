import { Types } from 'mongoose';
import { Notification, NotificationType } from '../models/Notification.js';

export async function createNotification(params: {
  userId: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  dedupeKey?: string;
}): Promise<void> {
  try {
    if (params.dedupeKey) {
      await Notification.updateOne(
        { userId: params.userId, dedupeKey: params.dedupeKey },
        {
          $setOnInsert: {
            userId: params.userId,
            type: params.type,
            title: params.title,
            message: params.message,
            link: params.link || '',
            dedupeKey: params.dedupeKey,
            read: false,
          },
        },
        { upsert: true }
      );
      return;
    }

    await Notification.create({
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link || '',
      read: false,
    });
  } catch (err) {
    // Ignore duplicate dedupeKey race errors safely
    if ((err as { code?: number }).code !== 11000) {
      console.error('[Notification] Failed to create notification:', err);
    }
  }
}
