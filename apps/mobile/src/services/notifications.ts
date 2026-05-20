import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: true
  })
});

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) return undefined;
  const existing = await Notifications.getPermissionsAsync();
  const finalStatus = existing.status === "granted" ? existing : await Notifications.requestPermissionsAsync();
  if (finalStatus.status !== "granted") return undefined;
  return Notifications.getExpoPushTokenAsync();
}
