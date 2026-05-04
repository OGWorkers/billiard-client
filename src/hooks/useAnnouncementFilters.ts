"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { geoService } from "@/services/geoService";

export interface FilterState {
  search: string;
  country: string;
  city: string;
  type: string;
  priceMin: string;
  priceMax: string;
  rating: string;
  sortBy: string;
  category: string;
  subcategory: string;
  priceType: string;
  condition: string;
  price: string;
  priceHourly: string;
  diameter: string;
  material: string;
  numbering: string;
  size: string;
  slabThickness: string;
  tableFurnitureType: string;
  cueCut: string;
  composition: string;
  accessoryType: string;
  furnitureKind: string;
  experience: string;
  qualification: string;
  studentSkillLevel: string;
}

export interface FilterOptions {
  countries: Array<{ value: string; label: string }>;
  cities: Array<{ value: string; label: string }>;
  types: Array<{ value: string; label: string }>;
  sortOptions: Array<{ value: string; label: string }>;
}

const initialState: FilterState = {
  search: "",
  country: "",
  city: "",
  type: "",
  priceMin: "",
  priceMax: "",
  rating: "",
  sortBy: "",
  category: "",
  subcategory: "",
  priceType: "",
  condition: "",
  price: "",
  priceHourly: "",
  diameter: "",
  material: "",
  numbering: "",
  size: "",
  slabThickness: "",
  tableFurnitureType: "",
  cueCut: "",
  composition: "",
  accessoryType: "",
  furnitureKind: "",
  experience: "",
  qualification: "",
  studentSkillLevel: "",
};

export function useAnnouncementFilters(initialOptions?: Partial<FilterOptions>) {
  const [filters, setFilters] = useState<FilterState>(initialState);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialState);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [countries, setCountries] = useState<Array<{ value: string; label: string }>>([]);
  const [cities, setCities] = useState<Array<{ value: string; label: string }>>([]);
  const [countryCode, setCountryCode] = useState("");

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await geoService.getCountries();
        const normalized = data.map((country) => ({
          value: country.code,
          label: country.name,
        }));
        setCountries(normalized);
      } catch (e) {
        console.error("Failed to load countries", e);
      }
    };

    void loadCountries();
  }, []);

  useEffect(() => {
    if (!countryCode) {
      void Promise.resolve().then(() => setCities([]));
      return;
    }

    const loadCities = async () => {
      try {
        const data = await geoService.getCities(countryCode);
        setCities(
          data.map((city) => ({
            value: city,
            label: city,
          })),
        );
      } catch (e) {
        console.error("Failed to load cities", e);
      }
    };

    void loadCities();
  }, [countryCode]);

  const options = useMemo(() => ({
    countries,
    cities,
    types: [],
    sortOptions: [
      {value: "", label: "Сортировать"},
      { value: "date", label: "По дате (новые)" },
      { value: "date_desc", label: "По дате (старые)" },
      { value: "price_asc", label: "По цене (сначала дешевые)" },
      { value: "price_desc", label: "По цене (сначала дорогие)" },
    ],
    ...initialOptions,
  }), [initialOptions, countries, cities]);

  const updateFilter = useCallback(<K extends keyof FilterState>(
    key: K,
    value: FilterState[K]
  ) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateMultipleFilters = useCallback((updates: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  }, []);

  const resetSpecificFilters = useCallback((keys: (keyof FilterState)[]) => {
    setFilters(prev => {
      const reset = { ...prev };
      keys.forEach(key => {
        reset[key] = initialState[key];
      });
      return reset;
    });
  }, []);

  const handlePriceTypeChange = useCallback((value: string) => {
    updateMultipleFilters({
      priceType: value,
      priceMin: "",
      priceMax: "",
      price: "",
      priceHourly: "",
    });
  }, [updateMultipleFilters]);

  const handlePriceChange = useCallback((field: "priceMin" | "priceMax", value: string) => {
    if (value && filters.priceType === "") {
      updateFilter("priceType", "fixed");
    }
    updateFilter(field, value);
  }, [filters.priceType, updateFilter]);

  const handleCountryChange = useCallback((key: string, value: string) => {
    setCountryCode(key);
    updateMultipleFilters({
      country: value,
      city: "",
    });
  }, [updateMultipleFilters]);

  const resetFilters = useCallback(() => {
    setFilters(initialState);
    setAppliedFilters(initialState);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return Object.entries(filters).some(([key, value]) => {
      if (key === "search" || key === "sortBy") return false;
      return Boolean(value);
    });
  }, [filters]);

  const activeFiltersCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === "search" || key === "sortBy") return false;
      return Boolean(value);
    }).length;
  }, [filters]);

  const toggleFilters = useCallback(() => {
    setIsFiltersOpen(prev => !prev);
  }, []);

  const closeFilters = useCallback(() => {
    setIsFiltersOpen(false);
  }, []);

  const applyFilters = useCallback(() => {
    setAppliedFilters(filters);
    closeFilters();
  }, [filters, closeFilters]);

  return {
    filters,
    appliedFilters,
    options,
    isFiltersOpen,
    hasActiveFilters,
    activeFiltersCount,
    updateFilter,
    updateMultipleFilters,
    resetFilters,
    resetSpecificFilters,
    handlePriceTypeChange,
    handlePriceChange,
    handleCountryChange,
    toggleFilters,
    closeFilters,
    applyFilters,
  };
}
