import "@/styles/tables/DataTable.css";
import type { ReactNode } from "react";

export type TableColumn<TRow> = {
  key: string;
  header: ReactNode;
  render: (row: TRow, index: number) => ReactNode;
  className?: string;
};

type DataTableProps<TRow> = {
  columns: Array<TableColumn<TRow>>;
  rows: TRow[];
  getRowKey: (row: TRow, index: number) => string | number;
  tableClassName?: string;
  rowClassName?: string;
  onRowClick?: (row: TRow) => void;
  rowAriaLabel?: (row: TRow) => string;
};

export default function DataTable<TRow>({
  columns,
  rows,
  getRowKey,
  tableClassName,
  rowClassName,
  onRowClick,
  rowAriaLabel,
}: DataTableProps<TRow>) {
  const isClickable = Boolean(onRowClick);

  return (
    <div className="app-data-table-wrapper">
      <table className={`app-data-table ${tableClassName ?? ""}`.trim()}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.className}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={getRowKey(row, rowIndex)}
              className={`${rowClassName ?? ""} ${isClickable ? "app-data-table__row--clickable" : ""}`.trim()}
              onClick={isClickable ? () => onRowClick?.(row) : undefined}
              onKeyDown={
                isClickable
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onRowClick?.(row);
                      }
                    }
                  : undefined
              }
              tabIndex={isClickable ? 0 : undefined}
              role={isClickable ? "button" : undefined}
              aria-label={isClickable ? rowAriaLabel?.(row) : undefined}
            >
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render(row, rowIndex)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
