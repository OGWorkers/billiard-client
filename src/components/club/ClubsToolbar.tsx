import Input from "../form/InputComponent";

export function ClubsToolbar({
  nameQuery,
  onNameQueryChange,
  cityQuery,
  onCityQueryChange,
}: {
  nameQuery: string;
  onNameQueryChange: (value: string) => void;
  cityQuery: string;
  onCityQueryChange: (value: string) => void;
}) {
  return (
    <div className="clubs-toolbar clubs-toolbar--top">
      <div className="clubs-toolbar__left clubs-toolbar__left--clubs">
        <Input
          variant="theme-search"
          value={nameQuery}
          onChange={onNameQueryChange}
          label="Поиск по названию клуба"
          placeholder="Название клуба..."
        />
        <Input
          variant="theme-search"
          leadingIcon="location"
          value={cityQuery}
          onChange={onCityQueryChange}
          label="Поиск по городу"
          placeholder="Город..."
        />
      </div>
    </div>
  );
}