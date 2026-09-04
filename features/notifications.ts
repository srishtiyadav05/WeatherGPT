import * as Notifications from 'expo-notifications';

export const sendWeatherNotification = async (
  alert: any
) => {
  if (!alert) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${alert.icon} ${alert.title}`,
      body: alert.message,
    },
    trigger: null,
  });
};