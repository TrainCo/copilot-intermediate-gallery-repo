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
  const filteredPhotos = useMemo(() => {
    return mockPhotos.filter((photo) => {
      const matchesTags = selectedTags.length === 0 ||
        selectedTags.some(tag => photo.tags.includes(tag.toLowerCase()));

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = q === '' ||
        photo.title.toLowerCase().includes(q) ||
        photo.tags.some(tag => tag.toLowerCase().includes(q)) ||
        (photo.photographer && photo.photographer.toLowerCase().includes(q));

      return matchesTags && matchesSearch;
    });
  }, [selectedTags, searchQuery]);

  const totalPhotos = filteredPhotos.length;
  const totalPages = Math.max(1, Math.ceil(totalPhotos / limit));
  const startIndex = Math.max(0, (currentPage - 1) * limit);
  const endIndex = currentPage * limit;
  const displayedPhotos = filteredPhotos.slice(startIndex, endIndex);
  const hasMore = endIndex < totalPhotos;

  return {
    filteredPhotos,
    displayedPhotos,
    totalPhotos,
    totalPages,
    hasMore,
  };
}
