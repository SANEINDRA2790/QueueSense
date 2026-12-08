import { NavigatorScreenParams } from '@react-navigation/native';
import { ServiceCategory } from '../types/domain';

export type HomeStackParamList = {
  HomeMain: undefined;
  ServiceDetails: { businessId: string };
  JoinQueue: { businessId: string; serviceId?: string };
};

export type ExploreStackParamList = {
  ExploreMain: { initialCategory?: ServiceCategory } | undefined;
  ServiceDetails: { businessId: string };
  JoinQueue: { businessId: string; serviceId?: string };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  ExploreTab: NavigatorScreenParams<ExploreStackParamList> | undefined;
  MyQueueTab: undefined;
  ActivityTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
};
