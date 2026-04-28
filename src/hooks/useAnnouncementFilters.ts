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
  // New fields for dynamic filtering
  category: string;
  subcategory: string;
  priceType: string;
  condition: string;
  price: string;
  priceHourly: string;
  // Equipment specific fields
  diameter: string;
  material: string;
  numbering: string;
  cueBallColor: string;
  cueBallDiameter: string;
  manufacturer: string;
  size: string;
  slabThickness: string;
  furnitureType: string;
  view: string;
  trimming: string;
  composition: string;
  accessoryType: string;
  // Coach/Master fields
  experience: string;
  qualification: string;
  actionType: string;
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
  // New fields for dynamic filtering
  category: "",
  subcategory: "",
  priceType: "",
  condition: "",
  price: "",
  priceHourly: "",
  // Equipment specific fields
  diameter: "",
  material: "",
  numbering: "",
  cueBallColor: "",
  cueBallDiameter: "",
  manufacturer: "",
  size: "",
  slabThickness: "",
  furnitureType: "",
  view: "",
  trimming: "",
  composition: "",
  accessoryType: "",
  // Coach/Master fields
  experience: "",
  qualification: "",
  actionType: "",
};

export function useAnnouncementFilters(initialOptions?: Partial<FilterOptions>) {
  const [filters, setFilters] = useState<FilterState>(initialState);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [countries, setCountries] = useState<Array<{ value: string; label: string }>>([]);
  const [cities, setCities] = useState<Array<{ value: string; label: string }>>([]);
  const [countryCode, setCountryCode] = useState("");

  // Загрузка стран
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

  // Загрузка городов при изменении страны
  useEffect(() => {
    if (!countryCode) {
      setCities([]);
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

  const defaultOptions: FilterOptions = {
    countries: countries,
    cities: cities,
    types: [],

    sortOptions: [
      {value: "", label: "Сортировать"},
      { value: "date", label: "По дате (новые)" },
      { value: "date_desc", label: "По дате (старые)" },
      { value: "price_asc", label: "По цене (сначала дешевые)" },
      { value: "price_desc", label: "По цене (сначала дорогие)" },
      { value: "name", label: "По названию (А-Я)" },
      { value: "name_desc", label: "По названию (Я-А)" },
    ],
  };

  const options = useMemo(() => ({
    ...defaultOptions,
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
    if (value === "negotiable") {
      // Apply negotiable price filter immediately
      updateMultipleFilters({
        priceType: "negotiable",
        priceMin: "negotiable",
        priceMax: "",
      });
    } else {
      // Clear price fields for other types
      updateMultipleFilters({
        priceType: value,
        priceMin: "",
        priceMax: "",
      });
    }
  }, [updateMultipleFilters]);

  const handlePriceChange = useCallback((field: "priceMin" | "priceMax", value: string) => {
    // Auto-detect priceType as "fixed" when user enters price
    if (value && filters.priceType === "") {
      updateFilter("priceType", "fixed");
    }
    updateFilter(field, value);
  }, [filters.priceType, updateFilter]);

  const handleCountryChange = useCallback((key: string, value: string) => {
    setCountryCode(key);
    updateMultipleFilters({
      country: value,
      city: "", // Сбрасываем город при смене страны
    });
  }, [updateMultipleFilters]);

  const resetFilters = useCallback(() => {
    setFilters(initialState);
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
    closeFilters();
  }, [closeFilters]);

  return {
    filters,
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
