import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowUpDown, Compass } from 'lucide-react-native';
import {
  CategoryCard,
  EmptyState,
  LoadingIndicator,
  SearchBar,
  ServiceCard,
} from '../components';
import { SERVICE_CATEGORIES } from '../constants';
import { useAppContext } from '../context/AppContext';
import { ExploreStackParamList, MainTabParamList } from '../navigation/types';
import { businessService } from '../services/businessService';
import { BusinessSortBy } from '../services/contracts';
import { colors, radii, spacing, typography } from '../theme';
import {
  AvailabilityStatus,
  Business,
  ServiceCategory,
} from '../types/domain';

type Props = CompositeScreenProps<
  NativeStackScreenProps<ExploreStackParamList, 'ExploreMain'>,
  BottomTabScreenProps<MainTabParamList>
>;

type CategoryFilter = ServiceCategory | 'All';
type AvailabilityFilter = AvailabilityStatus | 'All';

const AVAILABILITY_OPTIONS: { value: AvailabilityFilter; label: string }[] = [
  { value: 'All', label: 'All Status' },
  { value: 'Available', label: 'Available' },
  { value: 'Busy', label: 'Busy' },
];

const SORT_LABELS: Record<BusinessSortBy, string> = {
  waitTime: 'Shortest Wait',
  queueLength: 'Shortest Queue',
  recommended: 'Recommended',
};

const SORT_ORDER: BusinessSortBy[] = ['waitTime', 'queueLength', 'recommended'];

export function ExploreScreen({ navigation, route }: Props) {
  const { activeTicket } = useAppContext();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(
    route.params?.initialCategory ?? 'All',
  );
  const [selectedAvailability, setSelectedAvailability] =
    useState<AvailabilityFilter>('All');
  const [sortBy, setSortBy] = useState<BusinessSortBy>('waitTime');
  const [results, setResults] = useState<Business[]>([]);
  const [isFiltering, setIsFiltering] = useState(true);

  useEffect(() => {
    if (route.params?.initialCategory) {
      setSelectedCategory(route.params.initialCategory);
    }
  }, [route.params?.initialCategory]);

  const loadFilteredBusinesses = useCallback(async () => {
    setIsFiltering(true);
    try {
      const filtered = await businessService.filterBusinesses({
        query,
        category: selectedCategory,
        availability: selectedAvailability,
        sortBy,
      });
      setResults(filtered);
    } finally {
      setIsFiltering(false);
    }
  }, [query, selectedCategory, selectedAvailability, sortBy]);

  useEffect(() => {
    loadFilteredBusinesses();
  }, [loadFilteredBusinesses]);

  const cycleSort = () => {
    const currentIndex = SORT_ORDER.indexOf(sortBy);
    const nextIndex = (currentIndex + 1) % SORT_ORDER.length;
    setSortBy(SORT_ORDER[nextIndex]);
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedAvailability('All');
    setSortBy('waitTime');
  };

  const handleOpenDetails = (business: Business) => {
    navigation.navigate('ServiceDetails', { businessId: business.id });
  };

  const handleJoinPress = (business: Business) => {
    if (activeTicket?.businessId === business.id) {
      navigation.navigate('MyQueueTab');
      return;
    }
    navigation.navigate('JoinQueue', {
      businessId: business.id,
      serviceId: business.services[0]?.id,
    });
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedAvailability !== 'All';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore Services</Text>
        <Text style={styles.subtitle}>
          Compare live queue lengths and estimated waiting times
        </Text>
      </View>

      <View style={styles.controlsWrapper}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search provider, category, or service..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsRow}
        >
          <Pressable
            onPress={() => setSelectedCategory('All')}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedCategory === 'All' }}
            style={[
              styles.allChip,
              selectedCategory === 'All' ? styles.allChipSelected : undefined,
            ]}
          >
            <Text
              style={[
                styles.allChipLabel,
                selectedCategory === 'All'
                  ? styles.allChipLabelSelected
                  : undefined,
              ]}
            >
              All
            </Text>
          </Pressable>

          {SERVICE_CATEGORIES.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              compact
              selected={selectedCategory === category.id}
              onPress={() =>
                setSelectedCategory(prev =>
                  prev === category.id ? 'All' : category.id,
                )
              }
            />
          ))}
        </ScrollView>

        <View style={styles.filterToolbar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.availabilityRow}
          >
            {AVAILABILITY_OPTIONS.map(option => {
              const selected = selectedAvailability === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setSelectedAvailability(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.filterPill,
                    selected ? styles.filterPillSelected : undefined,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      selected ? styles.filterPillTextSelected : undefined,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            onPress={cycleSort}
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${SORT_LABELS[sortBy]}`}
            style={({ pressed }) => [
              styles.sortButton,
              pressed ? styles.sortPressed : undefined,
            ]}
          >
            <ArrowUpDown size={14} color={colors.accent} strokeWidth={2.2} />
            <Text style={styles.sortText}>{SORT_LABELS[sortBy]}</Text>
          </Pressable>
        </View>
      </View>

      {isFiltering ? (
        <LoadingIndicator label="Finding nearby queues..." />
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            results.length > 0 ? (
              <View style={styles.resultsMetaRow}>
                <Text style={styles.resultsCount}>
                  {results.length} provider{results.length === 1 ? '' : 's'}{' '}
                  found
                </Text>
                {hasActiveFilters ? (
                  <Pressable onPress={resetFilters} hitSlop={8}>
                    <Text style={styles.resetLink}>Reset filters</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <EmptyState
              icon={
                <Compass size={26} color={colors.accent} strokeWidth={1.8} />
              }
              title="No providers match these filters"
              description="Try clearing your search query or switching availability to All Status."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          }
          renderItem={({ item }) => (
            <ServiceCard
              business={item}
              hasActiveTicketForBusiness={activeTicket?.businessId === item.id}
              onPress={() => handleOpenDetails(item)}
              onJoinPress={() => handleJoinPress(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: 2,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  controlsWrapper: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  categoryChipsRow: {
    gap: spacing.xs,
    paddingRight: spacing.xs,
  },
  allChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  allChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  allChipLabel: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  allChipLabelSelected: {
    color: colors.textInverse,
  },
  filterToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  availabilityRow: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  filterPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  filterPillSelected: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  filterPillText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  filterPillTextSelected: {
    color: colors.accent,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  sortPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  sortText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxl,
    gap: spacing.sm + 2,
  },
  resultsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 2,
  },
  resultsCount: {
    ...typography.caption,
    color: colors.textMuted,
  },
  resetLink: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
});
