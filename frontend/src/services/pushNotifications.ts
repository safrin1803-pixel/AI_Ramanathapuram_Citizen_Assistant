import { api } from './api';

export interface PushAlertMessage {
  id: string;
  title: string;
  body: string;
  category?: string;
  actionUrl?: string;
  receivedAt: string;
}

class PushNotificationService {
  private isInitialized = false;
  private currentToken: string | null = null;
  private alertsHistory: PushAlertMessage[] = [];

  constructor() {
    this.currentToken = localStorage.getItem('rmd_fcm_token');
    const cached = localStorage.getItem('rmd_alerts_history');
    if (cached) {
      try {
        this.alertsHistory = JSON.parse(cached);
      } catch {
        this.alertsHistory = [];
      }
    }
  }

  public getStoredToken(): string | null {
    return this.currentToken || localStorage.getItem('rmd_fcm_token');
  }

  public getAlerts(): PushAlertMessage[] {
    return this.alertsHistory;
  }

  public clearAlerts() {
    this.alertsHistory = [];
    localStorage.removeItem('rmd_alerts_history');
  }

  public async initPushNotifications(): Promise<boolean> {
    if (this.isInitialized) return true;
    this.isInitialized = true;

    if (!this.currentToken) {
      const generatedToken = 'RAMNAD-CITIZEN-' + Math.random().toString(36).substring(2, 10).toUpperCase();
      this.currentToken = generatedToken;
      localStorage.setItem('rmd_fcm_token', generatedToken);
    }

    // Load initial disaster alert into history if empty
    if (this.alertsHistory.length === 0) {
      try {
        const disasterData = await api.getDisasterAlerts();
        if (disasterData && disasterData.length > 0) {
          const first = disasterData[0];
          this.alertsHistory.push({
            id: first.id,
            title: first.title_ta || first.title_en,
            body: first.description_ta || first.description_en,
            category: first.category || 'weather',
            receivedAt: new Date().toLocaleTimeString('ta-IN')
          });
          localStorage.setItem('rmd_alerts_history', JSON.stringify(this.alertsHistory));
        }
      } catch {
        // ignore
      }
    }

    return true;
  }

  public async requestPermissions(): Promise<boolean> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        return result === 'granted';
      } catch {
        return true;
      }
    }
    return true;
  }
}

export const pushService = new PushNotificationService();
