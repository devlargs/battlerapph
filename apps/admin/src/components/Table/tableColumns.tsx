import { useState } from 'react';
import { FaTableColumns } from 'react-icons/fa6';
import { Badge, Button, Checkbox, Popover, ScrollArea, Stack, Text } from '@mantine/core';
import { useResizableColumns } from './columnResize';

export interface TableColumn {
  key: string;
  /** Names the column in the Columns panel and on its resize handle. */
  label: string;
}

/** The page toolbar element where a table's Columns button sits, inline with the filters. */
export const TABLE_COLUMNS_SLOT_ID = 'table-columns-slot';

const storageName = (storageKey: string) => `admin:hidden-columns:${storageKey}`;

function readHidden(storageKey: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageName(storageKey)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((key) => typeof key === 'string') : [];
  } catch {
    return [];
  }
}

function writeHidden(storageKey: string, hidden: string[]) {
  try {
    if (hidden.length) {
      localStorage.setItem(storageName(storageKey), JSON.stringify(hidden));
    } else {
      localStorage.removeItem(storageName(storageKey));
    }
  } catch {
    // Storage can be full or blocked; the choice then lasts until the page is left.
  }
}

interface ColumnsMenuProps {
  columns: TableColumn[];
  hidden: string[];
  onChange: (hidden: string[]) => void;
}

function ColumnsMenu({ columns, hidden, onChange }: ColumnsMenuProps) {
  const onlyOneVisible = columns.length - hidden.length === 1;

  return (
    <Popover position="bottom-end" shadow="md" withArrow trapFocus returnFocus>
      <Popover.Target>
        <Button
          size="xs"
          variant={hidden.length ? 'light' : 'default'}
          leftSection={<FaTableColumns aria-hidden />}
          rightSection={
            hidden.length ? (
              <Badge size="sm" circle aria-label={`${hidden.length} hidden`}>
                {hidden.length}
              </Badge>
            ) : null
          }
        >
          Columns
        </Button>
      </Popover.Target>
      <Popover.Dropdown w={240}>
        <Stack gap="sm">
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            Visible columns
          </Text>
          <ScrollArea.Autosize mah="50vh" offsetScrollbars="present">
            {/* The padding keeps the checkboxes' focus rings inside the scroll area. */}
            <Stack gap="xs" p={4}>
              {columns.map(({ key, label }) => {
                const visible = !hidden.includes(key);
                return (
                  <Checkbox
                    key={key}
                    size="sm"
                    label={label}
                    checked={visible}
                    disabled={visible && onlyOneVisible}
                    onChange={() =>
                      onChange(visible ? [...hidden, key] : hidden.filter((item) => item !== key))
                    }
                  />
                );
              })}
            </Stack>
          </ScrollArea.Autosize>
          <Button size="xs" variant="subtle" disabled={!hidden.length} onClick={() => onChange([])}>
            Show all columns
          </Button>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

/**
 * What every admin table shares: columns an admin can hide and resize, both
 * kept per table in localStorage. Render `columnsMenu` above the table and skip
 * the header and cells of a column that is not `isVisible`.
 */
export function useTableColumns(storageKey: string, columns: TableColumn[]) {
  const [state, setState] = useState(() => ({ storageKey, hidden: readHidden(storageKey) }));
  if (state.storageKey !== storageKey) {
    setState({ storageKey, hidden: readHidden(storageKey) });
  }

  const known = columns.map(({ key }) => key).filter((key) => state.hidden.includes(key));
  // A stored choice that hides everything would leave a table with nothing in it.
  const hidden = known.length < columns.length ? known : [];
  const isVisible = (key: string) => !hidden.includes(key);
  const visibleKeys = (without: string[]) =>
    columns.map(({ key }) => key).filter((key) => !without.includes(key));

  const { fillWidths, ...resize } = useResizableColumns(storageKey, visibleKeys(hidden));

  const changeHidden = (next: string[]) => {
    fillWidths(visibleKeys(next));
    setState({ storageKey, hidden: next });
    writeHidden(storageKey, next);
  };

  return {
    ...resize,
    isVisible,
    columnsMenu: <ColumnsMenu columns={columns} hidden={hidden} onChange={changeHidden} />,
  };
}
