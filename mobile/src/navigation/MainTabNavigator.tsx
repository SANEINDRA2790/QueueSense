import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  Clock3,
  Compass,
  Home,
  Ticket,
  User as UserIcon,
} from 'lucide-react-native';
import { ExploreScreen } from '../screens/ExploreScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { JoinQueueScreen } from '../screens/JoinQueueScreen';
import { MyQueueScreen } from '../screens/MyQueueScreen';
import { ServiceDetailsScreen } from '../screens/ServiceDetailsScreen';
import { StagePlaceholder } from '../screens/StagePlaceholder';
import { colors, typography } from '../theme';
import {
  ExploreStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from './types';

const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function ActivityPlaceholderScreen() {
  return (
    <StagePlaceholder
      title="Activity"
      subtitle="Completed and cancelled queue booking history will be built in Stage 6."
    />
  );
}

function ProfilePlaceholderScreen() {
  return (
    <StagePlaceholder
      title="Profile"
      subtitle="Account details, notification preferences, and support will be built in Stage 6."
    />
  );
}

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen
        name="ServiceDetails"
        component={ServiceDetailsScreen}
      />
      <HomeStack.Screen name="JoinQueue" component={JoinQueueScreen} />
    </HomeStack.Navigator>
  );
}

function ExploreStackNavigator() {
  return (
    <ExploreStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <ExploreStack.Screen name="ExploreMain" component={ExploreScreen} />
      <ExploreStack.Screen
        name="ServiceDetails"
        component={ServiceDetailsScreen}
      />
      <ExploreStack.Screen name="JoinQueue" component={JoinQueueScreen} />
    </ExploreStack.Navigator>
  );
}

interface TabIconProps {
  color: string;
  size: number;
}

const renderHomeIcon = ({ color, size }: TabIconProps) => (
  <Home size={size} color={color} strokeWidth={2} />
);

const renderExploreIcon = ({ color, size }: TabIconProps) => (
  <Compass size={size} color={color} strokeWidth={2} />
);

const renderMyQueueIcon = ({ color, size }: TabIconProps) => (
  <Ticket size={size} color={color} strokeWidth={2} />
);

const renderActivityIcon = ({ color, size }: TabIconProps) => (
  <Clock3 size={size} color={color} strokeWidth={2} />
);

const renderProfileIcon = ({ color, size }: TabIconProps) => (
  <UserIcon size={size} color={color} strokeWidth={2} />
);

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Home',
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name="ExploreTab"
        component={ExploreStackNavigator}
        options={{
          title: 'Explore',
          tabBarIcon: renderExploreIcon,
        }}
      />
      <Tab.Screen
        name="MyQueueTab"
        component={MyQueueScreen}
        options={{
          title: 'My Queue',
          tabBarIcon: renderMyQueueIcon,
        }}
      />
      <Tab.Screen
        name="ActivityTab"
        component={ActivityPlaceholderScreen}
        options={{
          title: 'Activity',
          tabBarIcon: renderActivityIcon,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfilePlaceholderScreen}
        options={{
          title: 'Profile',
          tabBarIcon: renderProfileIcon,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 6,
    height: Platform.OS === 'ios' ? 84 : 64,
  },
  tabLabel: {
    ...typography.micro,
    fontSize: 11,
    letterSpacing: 0,
    marginBottom: Platform.OS === 'ios' ? 0 : 6,
  },
});
