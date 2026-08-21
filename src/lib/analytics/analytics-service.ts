import { AnalyticsEvent } from '../../types';

class AnalyticsService {
  private events: AnalyticsEvent[] = [];

  public track(eventName: string, payload?: Record<string, any>) {
    const event: AnalyticsEvent = {
      eventName,
      payload,
      timestamp: new Date().toISOString(),
    };
    this.events.push(event);
    console.log('[Analytics Event]', eventName, payload || '');
  }

  public getEvents(): AnalyticsEvent[] {
    return this.events;
  }
}

export const analytics = new AnalyticsService();
