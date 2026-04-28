"use client";

import { useState, useCallback, useEffect } from "react";
import { Search, Filter, LayoutGrid, List, ChevronDown, MapPin } from "lucide-react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import SecondaryButton from "@/components/button/SecondaryButton";
import PrimaryButton from "@/components/button/PrimaryButton";
import { useAnnouncementFilters, type FilterState } from "@/hooks/useAnnouncementFilters";
import "@/styles/components/SearchAndFilterBar.css";

interface SearchAndFilterBarProps {
  viewMode: "cards" | "list";
  onViewModeChange: (mode: "cards" | "list") => void;
  onFiltersChange?: (filters: FilterState) => void;
}

export default function SearchAndFilterBar({
  viewMode,
  onViewModeChange,
  onFiltersChange,
}: SearchAndFilterBarProps) {
  const [searchValue, setSearchValue] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const {
    filters,
    options,
    isFiltersOpen,
    hasActiveFilters,
    activeFiltersCount,
    updateFilter,
    updateMultipleFilters,
    resetFilters,
    handlePriceTypeChange,
    handlePriceChange,
    handleCountryChange,
    resetSpecificFilters,
    toggleFilters,
    closeFilters,
    applyFilters,
  } = useAnnouncementFilters();

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilter("search", searchValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, updateFilter]);

  // Notify parent of filter changes
  useEffect(() => {
    onFiltersChange?.(filters);
  }, [filters, onFiltersChange]);

  // Handle smooth closing animation
  useEffect(() => {
    if (!isFiltersOpen && isClosing) {
      const timer = setTimeout(() => {
        setIsClosing(false);
      }, 400); // Match the CSS transition duration
      return () => clearTimeout(timer);
    }
  }, [isFiltersOpen, isClosing]);

  // Start closing animation when filters are being closed
  const handleToggleFilters = useCallback(() => {
    if (isFiltersOpen) {
      setIsClosing(true);
      // Delay the actual closing to allow animation to start
      setTimeout(() => {
        toggleFilters();
      }, 50);
    } else {
      toggleFilters();
    }
  }, [isFiltersOpen, toggleFilters]);

  const handleCategoryChange = useCallback((value: string) => {
    // Reset specific filters when category changes
    const specificFilters: (keyof FilterState)[] = [
      "subcategory", "diameter", "material", "numbering", "cueBallColor", "cueBallDiameter",
      "manufacturer", "size", "slabThickness", "furnitureType", "view", "trimming",
      "composition", "accessoryType", "experience", "qualification", "actionType"
    ];
    
    // Reset condition filter for non-equipment categories
    if (value === "coach" || value === "master") {
      specificFilters.push("condition");
    }
    
    resetSpecificFilters(specificFilters);
    updateFilter("category", value);
  }, [updateFilter, resetSpecificFilters]);

  const handleSubcategoryChange = useCallback((value: string) => {
    // Reset equipment-specific filters when subcategory changes
    const equipmentFilters: (keyof FilterState)[] = [
      "diameter", "material", "numbering", "cueBallColor", "cueBallDiameter",
      "manufacturer", "size", "slabThickness", "furnitureType", "view", "trimming",
      "composition", "accessoryType"
    ];
    resetSpecificFilters(equipmentFilters);
    updateFilter("subcategory", value);
  }, [updateFilter, resetSpecificFilters]);

  const handleTypeChange = useCallback((value: string) => {
    updateFilter("type", value);
  }, [updateFilter]);

  const handleSortChange = useCallback((value: string) => {
    updateFilter("sortBy", value);
  }, [updateFilter]);

  const handleAdvancedFiltersApply = useCallback(() => {
    applyFilters();
  }, [applyFilters]);

  const handleResetFilters = useCallback(() => {
    resetFilters();
    setSearchValue("");
  }, [resetFilters]);

  // Filter cities based on selected country (simplified logic)
  // const filteredCities = options.cities; // In real app, this would be filtered by country

  return (
    <>
      <div className="search-filter-bar">
        <div className="search-filter-bar__search">
          <Input
            variant="theme-search"
            placeholder="Поиск по названию..."
            value={searchValue}
            onChange={setSearchValue}
            leadingIcon="search"
          />
        </div>

        <div className="search-filter-bar__filter">
          <ComboboxComponent
            items={options.countries}
            value={filters.country}
            placeholder="Страна"
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(key, value) => handleCountryChange(key, value)}
            leadingIcon={<MapPin size={14} />}
          />
        </div>

        <div className="search-filter-bar__filter">
          <ComboboxComponent
            items={options.cities}
            value={filters.city}
            placeholder="Город"
            getKey={(item) => item.value}
            getValue={(item) => item.label}
            onChange={(_, value) => updateFilter("city", value)}
            leadingIcon={<MapPin size={14} />}
          />
        </div>

        <div className="search-filter-bar__sort">
          <SelectDropdown
            value={filters.sortBy}
            options={options.sortOptions}
            onChange={handleSortChange}
            ariaLabel="Сортировка"
          />
        </div>

        <div className="search-filter-bar__filter-btn">
          <SecondaryButton
            text="Фильтры"
            onClick={handleToggleFilters}
            className={hasActiveFilters ? "has-active-filters" : ""}
            trailingIcon={<ChevronDown size={16} className={`chevron-icon ${isFiltersOpen ? 'rotated' : ''}`} />}
          />
          {activeFiltersCount > 0 && (
            <span className="filter-badge">{activeFiltersCount}</span>
          )}
        </div>

        <div className="search-filter-bar__view-toggle">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === "cards" ? "active" : ""}`}
            onClick={() => onViewModeChange("cards")}
            aria-label="Показать карточками"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => onViewModeChange("list")}
            aria-label="Показать списком"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      <div className={`advanced-filters-inline ${isFiltersOpen ? 'open' : ''} ${isClosing ? 'closing' : ''}`}>
        <div className="advanced-filters">
          <div className="advanced-filters__content">
            {/* Основные фильтры */}
            <div className="advanced-filters__section">
            <h4 className="advanced-filters__section-title">Основные фильтры</h4>
            
            <div className="advanced-filters__row">
              <div className="advanced-filters__field">
                <SelectDropdown
                  value={filters.category}
                  options={[
                    { value: "", label: "Категория" },
                    { value: "equipment", label: "Оборудование" },
                    { value: "coach", label: "Тренер" },
                    { value: "master", label: "Мастер" },
                  ]}
                  onChange={handleCategoryChange}
                  ariaLabel="Выбор категории"
                />
              </div>
            </div>
            
            {/* Динамические фильтры цены */}
            <div className="advanced-filters__row">
              <div className="advanced-filters__field">
                <SelectDropdown
                  value={filters.priceType}
                  options={[
                    { value: "", label: "Тип цены" },
                    { value: "fixed", label: "Фиксированная" },
                    { value: "negotiable", label: "Договорная" },
                    { value: "hourly", label: "Почасовая" },
                    { value: "range", label: "Диапазон" },
                  ]}
                  onChange={handlePriceTypeChange}
                  ariaLabel="Выбор типа цены"
                />
              </div>
              
              {filters.category !== "coach" && filters.category !== "master" && (
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.condition}
                    options={[
                      { value: "", label: "Состояние" },
                      { value: "new", label: "Новое" },
                      { value: "used", label: "Б/У" },
                    ]}
                    onChange={(value) => updateFilter("condition", value)}
                    ariaLabel="Выбор состояния"
                  />
                </div>
              )}
            </div>

            {/* Фильтры цены в зависимости от типа */}
            {filters.priceType === "fixed" && (
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <Input
                    placeholder="Цена"
                    value={filters.price}
                    onChange={(value) => updateFilter("price", value)}
                    type="number"
                  />
                </div>
              </div>
            )}

            {filters.priceType === "range" && (
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <Input
                    placeholder="Минимальная цена"
                    value={filters.priceMin}
                    onChange={(value) => updateFilter("priceMin", value)}
                    type="number"
                  />
                </div>
                <div className="advanced-filters__field">
                  <Input
                    placeholder="Максимальная цена"
                    value={filters.priceMax}
                    onChange={(value) => updateFilter("priceMax", value)}
                    type="number"
                  />
                </div>
              </div>
            )}

            {filters.priceType === "hourly" && (
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <Input
                    placeholder="Цена за час"
                    value={filters.priceHourly}
                    onChange={(value) => updateFilter("priceHourly", value)}
                    type="number"
                  />
                </div>
              </div>
            )}

                      </div>

          {/* Динамические фильтры для оборудования */}
          {filters.category === "equipment" && (
            <div className="advanced-filters__section">
              <h4 className="advanced-filters__section-title">Характеристики</h4>
              
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.subcategory}
                    options={[
                      { value: "", label: "Подкатегория" },
                      { value: "ball", label: "Шары" },
                      { value: "table", label: "Столы" },
                      { value: "furniture", label: "Мебель" },
                      { value: "cue", label: "Кии" },
                      { value: "accessories", label: "Аксессуары" },
                    ]}
                    onChange={handleSubcategoryChange}
                    ariaLabel="Выбор подкатегории"
                  />
                </div>
              </div>

              {/* Фильтры для шаров */}
              {filters.subcategory === "ball" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Диаметр"
                        value={filters.diameter}
                        onChange={(value) => updateFilter("diameter", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.material}
                        options={[
                          { value: "", label: "Материал" },
                          { value: "phenolic", label: "Фенол" },
                          { value: "resin", label: "Смола" },
                        ]}
                        onChange={(value) => updateFilter("material", value)}
                        ariaLabel="Выбор материала"
                      />
                    </div>
                  </div>
                  
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.numbering}
                        options={[
                          { value: "", label: "Нумерация" },
                          { value: "numbered", label: "Нумерованные" },
                          { value: "plain", label: "Без номеров" },
                        ]}
                        onChange={(value) => updateFilter("numbering", value)}
                        ariaLabel="Выбор нумерации"
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Цвет прицельного шара"
                        value={filters.cueBallColor}
                        onChange={(value) => updateFilter("cueBallColor", value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Фильтры для столов */}
              {filters.subcategory === "table" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Производитель"
                        value={filters.manufacturer}
                        onChange={(value) => updateFilter("manufacturer", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.size}
                        options={[
                          { value: "", label: "Размер" },
                          { value: "7ft", label: "7 футов" },
                          { value: "8ft", label: "8 футов" },
                          { value: "9ft", label: "9 футов" },
                        ]}
                        onChange={(value) => updateFilter("size", value)}
                        ariaLabel="Выбор размера"
                      />
                    </div>
                  </div>
                  
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.material}
                        options={[
                          { value: "", label: "Материал" },
                          { value: "slate", label: "Сланец" },
                          { value: "wood", label: "Дерево" },
                        ]}
                        onChange={(value) => updateFilter("material", value)}
                        ariaLabel="Выбор материала"
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Толщина плиты"
                        value={filters.slabThickness}
                        onChange={(value) => updateFilter("slabThickness", value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Фильтры для мебели */}
              {filters.subcategory === "furniture" && (
                <div className="advanced-filters__row">
                  <div className="advanced-filters__field">
                    <SelectDropdown
                      value={filters.furnitureType}
                      options={[
                        { value: "", label: "Тип мебели" },
                        { value: "chair", label: "Стулья" },
                        { value: "rack", label: "Стойки" },
                        { value: "light", label: "Светильники" },
                      ]}
                      onChange={(value) => updateFilter("furnitureType", value)}
                      ariaLabel="Выбор типа мебели"
                    />
                  </div>
                </div>
              )}

              {/* Фильтры для киев */}
              {filters.subcategory === "cue" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.view}
                        options={[
                          { value: "", label: "Вид" },
                          { value: "one-piece", label: "Односоставной" },
                          { value: "two-piece", label: "Двухсоставной" },
                        ]}
                        onChange={(value) => updateFilter("view", value)}
                        ariaLabel="Выбор вида"
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.trimming}
                        options={[
                          { value: "", label: "Отделка" },
                          { value: "leather", label: "Кожа" },
                          { value: "linen", label: "Лен" },
                        ]}
                        onChange={(value) => updateFilter("trimming", value)}
                        ariaLabel="Выбор отделки"
                      />
                    </div>
                  </div>
                  
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.material}
                        options={[
                          { value: "", label: "Материал" },
                          { value: "wood", label: "Дерево" },
                          { value: "carbon", label: "Карбон" },
                        ]}
                        onChange={(value) => updateFilter("material", value)}
                        ariaLabel="Выбор материала"
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.composition}
                        options={[
                          { value: "", label: "Состав" },
                          { value: "maple", label: "Клен" },
                          { value: "ash", label: "Ясень" },
                        ]}
                        onChange={(value) => updateFilter("composition", value)}
                        ariaLabel="Выбор состава"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Фильтры для аксессуаров */}
              {filters.subcategory === "accessories" && (
                <div className="advanced-filters__row">
                  <div className="advanced-filters__field">
                    <SelectDropdown
                      value={filters.accessoryType}
                      options={[
                        { value: "", label: "Тип аксессуаров" },
                        { value: "chalk", label: "Мел" },
                        { value: "glove", label: "Перчатки" },
                        { value: "bridge", label: "Мостик" },
                      ]}
                      onChange={(value) => updateFilter("accessoryType", value)}
                      ariaLabel="Выбор типа аксессуаров"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Фильтры для тренеров */}
          {filters.category === "coach" && (
            <div className="advanced-filters__section">
              <h4 className="advanced-filters__section-title">Характеристики</h4>
              
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.experience}
                    options={[
                      { value: "", label: "Опыт" },
                      { value: "1-3", label: "1-3 года" },
                      { value: "3-5", label: "3-5 лет" },
                      { value: "5+", label: "5+ лет" },
                    ]}
                    onChange={(value) => updateFilter("experience", value)}
                    ariaLabel="Выбор опыта"
                  />
                </div>
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.qualification}
                    options={[
                      { value: "", label: "Квалификация" },
                      { value: "beginner", label: "Начальный" },
                      { value: "intermediate", label: "Средний" },
                      { value: "professional", label: "Профессионал" },
                    ]}
                    onChange={(value) => updateFilter("qualification", value)}
                    ariaLabel="Выбор квалификации"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Фильтры для мастеров */}
          {filters.category === "master" && (
            <div className="advanced-filters__section">
              <h4 className="advanced-filters__section-title">Характеристики</h4>
              
              <div className="advanced-filters__row">
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.experience}
                    options={[
                      { value: "", label: "Опыт" },
                      { value: "1-3", label: "1-3 года" },
                      { value: "3-5", label: "3-5 лет" },
                      { value: "5+", label: "5+ лет" },
                    ]}
                    onChange={(value) => updateFilter("experience", value)}
                    ariaLabel="Выбор опыта"
                  />
                </div>
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.actionType}
                    options={[
                      { value: "", label: "Тип работ" },
                      { value: "repair", label: "Ремонт" },
                      { value: "maintenance", label: "Обслуживание" },
                      { value: "custom", label: "На заказ" },
                    ]}
                    onChange={(value) => updateFilter("actionType", value)}
                    ariaLabel="Выбор типа работ"
                  />
                </div>
              </div>
            </div>
          )}

          

          </div>
          <div className="advanced-filters__actions">
            <SecondaryButton
              text="Сбросить"
              onClick={handleResetFilters}
              className="advanced-filters__reset"
            />
            <PrimaryButton
              text="Применить"
              onClick={handleAdvancedFiltersApply}
              className="advanced-filters__apply"
            />
          </div>
        </div>
      </div>
    </>
  );
}
