"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { LayoutGrid, List, ChevronDown, MapPin, ArrowUpNarrowWide, ArrowDownWideNarrow, CalendarArrowDown, CalendarArrowUp } from "lucide-react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import SecondaryButton from "@/components/button/SecondaryButton";
import PrimaryButton from "@/components/button/PrimaryButton";
import { useAnnouncementFilters, type FilterState } from "@/hooks/useAnnouncementFilters";
import "@/styles/components/SearchAndFilterBar.css";
import {
  ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS,
  ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS,
  ANNOUNCEMENT_STUDENT_SKILL_OPTIONS,
} from "@/constants/announcementCharacteristics";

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
  const {
    filters,
    appliedFilters,
    options,
    isFiltersOpen,
    hasActiveFilters,
    activeFiltersCount,
    updateFilter,
    resetFilters,
    handlePriceTypeChange,
    handleCountryChange,
    resetSpecificFilters,
    toggleFilters,
    applyFilters,
  } = useAnnouncementFilters();

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilter("search", searchValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, updateFilter]);

  // Notify parent: immediately for search/sort, on Apply for everything else
  useEffect(() => {
    onFiltersChange?.({ ...appliedFilters, search: filters.search, sortBy: filters.sortBy });
  }, [appliedFilters, filters.search, filters.sortBy, onFiltersChange]);

  const handleCategoryChange = useCallback((value: string) => {
    // Reset specific filters when category changes
    const specificFilters: (keyof FilterState)[] = [
      "subcategory", "diameter", "material", "numbering",
      "size", "slabThickness", "tableFurnitureType", "cueCut",
      "composition", "accessoryType", "furnitureKind", "experience", "qualification", "studentSkillLevel"
    ];
    
    // Состояние товара только для оборудования — сбрасываем при любом другом выборе категории
    if (value !== "equipment") {
      specificFilters.push("condition");
    }
    
    resetSpecificFilters(specificFilters);
    updateFilter("category", value);
  }, [updateFilter, resetSpecificFilters]);

  const handleSubcategoryChange = useCallback((value: string) => {
    // Reset equipment-specific filters when subcategory changes
    const equipmentFilters: (keyof FilterState)[] = [
      "diameter", "material", "numbering",
      "size", "slabThickness", "tableFurnitureType", "cueCut",
      "composition", "accessoryType", "furnitureKind"
    ];
    resetSpecificFilters(equipmentFilters);
    updateFilter("subcategory", value);
  }, [updateFilter, resetSpecificFilters]);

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

  const sortOptions = useMemo(() => [
    { value: "", label: "Сортировать" },
    { value: "date", label: <span className="sort-option-label"><span>По дате</span><CalendarArrowDown size={20} /></span> },
    { value: "date_desc", label: <span className="sort-option-label"><span>По дате</span><CalendarArrowUp size={20} /></span> },
    { value: "price_asc", label: <span className="sort-option-label"><span>По цене</span><ArrowDownWideNarrow size={20} aria-hidden /></span> },
    { value: "price_desc", label: <span className="sort-option-label"><span>По цене</span><ArrowUpNarrowWide size={20} aria-hidden /></span> },
  ], []);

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

        <div className="search-filter-bar__sort">
          <SelectDropdown
            value={filters.sortBy}
            options={sortOptions}
            onChange={handleSortChange}
            ariaLabel="Сортировка"
            className="search-filter-bar__sort-select"
            menuClassName="search-filter-bar__sort-menu"
          />
        </div>

        <div className="search-filter-bar__filter-btn">
          <SecondaryButton
            text="Фильтры"
            onClick={toggleFilters}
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

      <div className={`advanced-filters-inline ${isFiltersOpen ? 'open' : ''}`}>
        <div className="advanced-filters">
          <div className="advanced-filters__content">
            {/* Основные фильтры */}
            <div className="advanced-filters__section">
            <h4 className="advanced-filters__section-title">Основные фильтры</h4>

            <div className="advanced-filters__row advanced-filters__row--location-category">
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
              <div className="advanced-filters__field">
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
              <div className="advanced-filters__field">
                <ComboboxComponent
                  items={options.cities}
                  value={filters.city}
                  placeholder={filters.country ? "Город" : "Сначала страна"}
                  getKey={(item) => item.value}
                  getValue={(item) => item.label}
                  onChange={(_, value) => updateFilter("city", value)}
                  leadingIcon={<MapPin size={14} />}
                  disabled={!filters.country}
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
                  ]}
                  onChange={handlePriceTypeChange}
                  ariaLabel="Выбор типа цены"
                />
              </div>
              
              {filters.category === "equipment" && (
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
                      { value: "balls", label: "Шары" },
                      { value: "tables", label: "Столы" },
                      { value: "cues", label: "Кии" },
                      // { value: "chalk", label: "Мел" },
                      // { value: "cases", label: "Кейсы" },
                      // { value: "gloves", label: "Перчатки" },
                      { value: "accessories", label: "Аксессуары" },
                      { value: "furniture", label: "Мебель" },
                    ]}
                    onChange={handleSubcategoryChange}
                    ariaLabel="Выбор подкатегории"
                  />
                </div>
              </div>

              {/* Фильтры для шаров */}
                {filters.subcategory === "balls" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        type="number"
                        min={0}
                        step={1}
                        placeholder="Диаметр (мм)"
                        value={filters.diameter}
                        onChange={(value) => updateFilter("diameter", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Материал"
                        value={filters.material}
                        onChange={(value) => updateFilter("material", value)}
                      />
                    </div>
                  </div>
                  
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.numbering}
                        options={[
                          { value: "", label: "Нумерация" },
                          { value: "true", label: "С нумерацией" },
                          { value: "false", label: "Без нумерации" },
                        ]}
                        onChange={(value) => updateFilter("numbering", value)}
                        ariaLabel="Выбор нумерации"
                      />
                    </div>

                  </div>
                </>
              )}

              {/* Фильтры для столов */}
              {filters.subcategory === "tables" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Размер стола"
                        value={filters.size}
                        onChange={(value) => updateFilter("size", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Материал"
                        value={filters.material}
                        onChange={(value) => updateFilter("material", value)}
                      />
                    </div>
                  </div>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Толщина плиты (мм)"
                        value={filters.slabThickness}
                        onChange={(value) => updateFilter("slabThickness", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Обивка / отделка стола"
                        value={filters.tableFurnitureType}
                        onChange={(value) => updateFilter("tableFurnitureType", value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Фильтры для киев */}
              {filters.subcategory === "cues" && (
                <>
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Запил кия"
                        value={filters.cueCut}
                        onChange={(value) => updateFilter("cueCut", value)}
                      />
                    </div>
                    <div className="advanced-filters__field">
                      <Input
                        placeholder="Материал"
                        value={filters.material}
                        onChange={(value) => updateFilter("material", value)}
                      />
                    </div>
                  </div>
                  
                  <div className="advanced-filters__row">
                    <div className="advanced-filters__field">
                      <SelectDropdown
                        value={filters.composition}
                        options={ANNOUNCEMENT_CUE_COMPOSITION_OPTIONS}
                        onChange={(value) => updateFilter("composition", value)}
                        ariaLabel="Выбор состава кия"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Фильтры для аксессуаров */}
              {filters.subcategory === "accessories" && (
                <div className="advanced-filters__row">
                  <div className="advanced-filters__field">
                    <Input
                      placeholder="Тип аксессуара"
                      value={filters.accessoryType}
                      onChange={(value) => updateFilter("accessoryType", value)}
                    />
                  </div>
                </div>
              )}

              {filters.subcategory === "furniture" && (
                <div className="advanced-filters__row">
                  <div className="advanced-filters__field">
                    <Input
                      placeholder="Вид мебели"
                      value={filters.furnitureKind}
                      onChange={(value) => updateFilter("furnitureKind", value)}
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
                    value={filters.studentSkillLevel}
                    options={ANNOUNCEMENT_STUDENT_SKILL_OPTIONS}
                    onChange={(value) => updateFilter("studentSkillLevel", value)}
                    ariaLabel="Уровень учеников"
                  />
                </div>
                <div className="advanced-filters__field">
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Опыт (лет)"
                    value={filters.experience}
                    onChange={(value) => updateFilter("experience", value)}
                  />
                </div>
              </div>
              <div className="advanced-filters__row">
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
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    placeholder="Опыт (лет)"
                    value={filters.experience}
                    onChange={(value) => updateFilter("experience", value)}
                  />
                </div>
                <div className="advanced-filters__field">
                  <SelectDropdown
                    value={filters.qualification}
                    options={ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS}
                    onChange={(value) => updateFilter("qualification", value)}
                    ariaLabel="Тип работы"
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
