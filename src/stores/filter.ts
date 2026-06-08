import { writable, derived } from 'svelte/store';
import type { FilterOptions, SortType, Post } from '../types';
import { sortedPosts } from './posts';

const initialFilter: FilterOptions = {
  minDistance: null,
  maxDistance: null,
  minPace: null,
  maxPace: null,
  dateFrom: null,
  dateTo: null
};

export const filter = writable<FilterOptions>(initialFilter);
export const sortType = writable<SortType>('time');

export const filteredPosts = derived(
  [sortedPosts, filter, sortType],
  ([$sortedPosts, $filter, $sortType]) => {
    let result = [...$sortedPosts];

    if ($filter.minDistance !== null) {
      result = result.filter((p) => p.runningData.distance >= $filter.minDistance!);
    }
    if ($filter.maxDistance !== null) {
      result = result.filter((p) => p.runningData.distance <= $filter.maxDistance!);
    }
    if ($filter.minPace !== null) {
      result = result.filter((p) => p.runningData.avgPace >= $filter.minPace!);
    }
    if ($filter.maxPace !== null) {
      result = result.filter((p) => p.runningData.avgPace <= $filter.maxPace!);
    }
    if ($filter.dateFrom !== null) {
      result = result.filter((p) => p.createdAt >= $filter.dateFrom!);
    }
    if ($filter.dateTo !== null) {
      result = result.filter((p) => p.createdAt <= $filter.dateTo!);
    }

    switch ($sortType) {
      case 'distance':
        result.sort((a, b) => b.runningData.distance - a.runningData.distance);
        break;
      case 'pace':
        result.sort((a, b) => a.runningData.avgPace - b.runningData.avgPace);
        break;
      case 'time':
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }

    return result;
  }
);

export function resetFilter() {
  filter.set(initialFilter);
  sortType.set('time');
}

export function setSort(type: SortType) {
  sortType.set(type);
}
