'use client';

import { useMemo } from 'react';
import { Photo, mockPhotos } from '@/lib/mock-photo-data';

interface UseGalleryFilterProps {
  selectedTags: string[];
  searchQuery: string;
  currentPage: number;
  limit?: number;
}

interface UseGalleryFilterReturn {
  filteredPhotos: Photo[];
  displayedPhotos: Photo[];
  totalPhotos: number;
  totalPages: number;
  hasMore: boolean;
}

export function useGalleryFilter({
  selectedTags,
  searchQuery,
  currentPage,
  limit = 6,
}: UseGalleryFilterProps): UseGalleryFilterReturn {
  const normalizedQuery = (searchQuery ?? '').trim().toLowerCase();

  const normalizedSelectedTags = useMemo(
    () => selectedTags.map(t => t.trim().toLowerCase()).filter(Boolean),
    [selectedTags]
  );

  const selectedTagsSet = useMemo(() => new Set(normalizedSelectedTags), [normalizedSelectedTags]);

  const filteredPhotos = useMemo(() => {
    // Fast-path: no filters or search
    if (normalizedQuery === '' && selectedTagsSet.size === 0) return mockPhotos;

    return mockPhotos.filter((photo) => {
      const titleLower = photo.title.toLowerCase();
      const photographerLower = photo.photographer?.toLowerCase() ?? '';
      const tagsLower = photo.tags.map(t => t.toLowerCase());

      const matchesTags =
        selectedTagsSet.size === 0 || tagsLower.some(tag => selectedTagsSet.has(tag));

      const matchesSearch =
        normalizedQuery === '' ||
        titleLower.includes(normalizedQuery) ||
        photographerLower.includes(normalizedQuery) ||
        tagsLower.some(tag => tag.includes(normalizedQuery));

      return matchesTags && matchesSearch;
    });
  }, [normalizedQuery, selectedTagsSet]);

  const totalPhotos = filteredPhotos.length;
  const totalPages = Math.max(1, Math.ceil(totalPhotos / limit));

  const startIndex = Math.max(0, (currentPage - 1) * limit);
  const endIndex = Math.min(totalPhotos, currentPage * limit);

  const displayedPhotos = useMemo(() => filteredPhotos.slice(startIndex, endIndex), [filteredPhotos, startIndex, endIndex]);

  const hasMore = endIndex < totalPhotos;

  return {
    filteredPhotos,
    displayedPhotos,
    totalPhotos,
    totalPages,
    hasMore,
  };
}
