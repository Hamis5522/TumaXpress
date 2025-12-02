
// A generic package icon
const TUMA_XPRESS_ICON = 'https://i.imgur.com/8N4iJ2y.png'; 

class NotificationService {
  private permission: NotificationPermission = 'default';

  constructor() {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  public async requestPermission(): Promise<void> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support desktop notification');
      return;
    }

    if (this.permission === 'default') {
      const result = await Notification.requestPermission();
      this.permission = result;
      if (result === 'granted') {
        this.showNotification('Notifications Enabled', {
          body: 'You will now receive updates from TumaXpress.',
        });
      }
    }
  }

  public showNotification(title: string, options?: NotificationOptions): void {
    if (this.permission !== 'granted') {
      console.log('Notification permission not granted.');
      return;
    }

    const notificationOptions: NotificationOptions = {
      icon: TUMA_XPRESS_ICON,
      badge: TUMA_XPRESS_ICON,
      ...options,
    };

    new Notification(title, notificationOptions);
  }
}

export const notificationService = new NotificationService();
