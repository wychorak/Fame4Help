import "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Platform, Text, useColorScheme } from "react-native";
import { Bell, Home, MessageCircle, PlusCircle, Search, UserRound } from "lucide-react-native";
import { Component, type ReactNode, useEffect } from "react";
import { AuthScreen } from "./src/screens/AuthScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { DiscoverScreen } from "./src/screens/DiscoverScreen";
import { CreateCampaignScreen } from "./src/screens/CreateCampaignScreen";
import { InboxScreen } from "./src/screens/InboxScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { CampaignDetailScreen } from "./src/screens/CampaignDetailScreen";
import { ApplyCampaignScreen } from "./src/screens/ApplyCampaignScreen";
import { ApplicantsScreen } from "./src/screens/ApplicantsScreen";
import { ConversationScreen } from "./src/screens/ConversationScreen";
import { SafetySupportScreen } from "./src/screens/SafetySupportScreen";
import { LegalScreen } from "./src/screens/LegalScreen";
import { NotificationsScreen } from "./src/screens/NotificationsScreen";
import { useSessionStore } from "./src/store/session";
import { Screen } from "./src/components/Screen";
import { api } from "./src/services/api";

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

class AppErrorBoundary extends Component<{ children: ReactNode }, { message: string | undefined }> {
  state: { message: string | undefined } = { message: undefined };

  static getDerivedStateFromError(error: unknown) {
    return { message: error instanceof Error ? error.message : "Unexpected app error" };
  }

  render() {
    if (this.state.message) {
      return (
        <Screen>
          <Text style={{ marginTop: 80, fontSize: 28, fontWeight: "800", color: "#101214" }}>Fame4Help error</Text>
          <Text style={{ marginTop: 16, color: "#59606A", lineHeight: 22 }}>{this.state.message}</Text>
        </Screen>
      );
    }

    return this.props.children;
  }
}

function AppTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#8ACE00",
        tabBarStyle: { borderTopWidth: 0, height: 86, paddingTop: 10 }
      }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color }) => <Home color={color} /> }} />
      <Tabs.Screen name="Discover" component={DiscoverScreen} options={{ tabBarIcon: ({ color }) => <Search color={color} /> }} />
      <Tabs.Screen name="Create" component={CreateCampaignScreen} options={{ tabBarIcon: ({ color }) => <PlusCircle color={color} /> }} />
      <Tabs.Screen name="Inbox" component={InboxScreen} options={{ tabBarIcon: ({ color }) => <MessageCircle color={color} /> }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ color }) => <UserRound color={color} /> }} />
    </Tabs.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={AppTabs} />
      <Stack.Screen name="CampaignDetail" component={CampaignDetailScreen} />
      <Stack.Screen name="ApplyCampaign" component={ApplyCampaignScreen} />
      <Stack.Screen name="Applicants" component={ApplicantsScreen} />
      <Stack.Screen name="Conversation" component={ConversationScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="SafetySupport" component={SafetySupportScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const scheme = useColorScheme();
  const accessToken = useSessionStore((state) => state.accessToken);
  const accountType = useSessionStore((state) => state.accountType);
  const userId = useSessionStore((state) => state.userId);

  useEffect(() => {
    let cancelled = false;

    async function syncMobileInfra() {
      if (Platform.OS === "web") {
        return;
      }

      const [{ registerForPushNotificationsAsync }, { logFirebaseAppEvent, syncFirebaseInstallation }] = await Promise.all([
        import("./src/services/notifications"),
        import("./src/services/firebase")
      ]);
      const pushToken = await registerForPushNotificationsAsync();
      if (cancelled) {
        return;
      }

      await syncFirebaseInstallation({
        userId,
        accountType,
        pushToken: pushToken?.data
      });

      if (accessToken) {
        if (pushToken?.data) {
          await api("/settings/me", {
            method: "PATCH",
            body: JSON.stringify({ firebasePushToken: pushToken.data, pushEnabled: true })
          });
        }
        await logFirebaseAppEvent("session_authenticated", {
          accountType: accountType ?? null
        });
      }
    }

    void syncMobileInfra().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [accessToken, accountType, userId]);

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer theme={scheme === "dark" ? DarkTheme : DefaultTheme}>
          <StatusBar style={scheme === "dark" ? "light" : "dark"} />
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {accessToken ? <Stack.Screen name="App" component={AppStack} /> : <Stack.Screen name="Auth" component={AuthScreen} />}
            <Stack.Screen name="Legal" component={LegalScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
