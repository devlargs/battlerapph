import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PageInfo } from '@/api/client';
import { fireEvent, render, screen } from '@/test-utils';
import { Column, PaginatedTable } from './Table';
import { TABLE_COLUMNS_SLOT_ID } from './tableColumns';

interface TestData {
  id?: string;
  name?: string | null;
  email?: string | null;
  age?: number;
  isActive?: boolean;
}

const mockData: TestData[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 30, isActive: true },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 25, isActive: false },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 35, isActive: true },
];

const basicColumns: Column<TestData>[] = [
  { title: 'Name', accessor: 'name' },
  { title: 'Email', accessor: 'email' },
  { title: 'Age', accessor: 'age' },
  { title: 'Active', accessor: 'isActive' },
];

const sortableColumns: Column<TestData>[] = [
  { title: 'Name', accessor: 'name', sortable: true },
  { title: 'Email', accessor: 'email', sortable: true },
  { title: 'Age', accessor: 'age', sortable: true },
  { title: 'Active', accessor: 'isActive' },
];

const mockPageInfo: PageInfo = {
  hasNextPage: true,
  hasPreviousPage: false,
  totalCount: 30,
  totalPages: 3,
  currentPage: 1,
};

describe('PaginatedTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('renders table with data correctly', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
    });

    it('renders table with custom column rendering', () => {
      const columnsWithRender: Column<TestData>[] = [
        { title: 'Name', accessor: 'name' },
        {
          title: 'Status',
          accessor: 'isActive',
          render: (row) => (
            <span data-testid={`status-${row.id}`}>{row.isActive ? 'Active' : 'Inactive'}</span>
          ),
        },
      ];

      render(
        <PaginatedTable
          columns={columnsWithRender}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      expect(screen.getByTestId('status-1')).toHaveTextContent('Active');
      expect(screen.getByTestId('status-2')).toHaveTextContent('Inactive');
      expect(screen.getByTestId('status-3')).toHaveTextContent('Active');
    });
  });

  describe('Loading State', () => {
    it('shows loader when loading', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={[]}
          limit={10}
          isLoading
          useLegacyPagination={false}
        />
      );

      expect(screen.getByTestId('loader')).toBeInTheDocument();
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('shows default empty message when no data', () => {
      render(
        <PaginatedTable columns={basicColumns} data={[]} limit={10} useLegacyPagination={false} />
      );

      expect(screen.getByText('No Data')).toBeInTheDocument();
      expect(screen.getByText('No data found.')).toBeInTheDocument();
    });

    it('shows custom empty message when provided', () => {
      const customMessage = 'No users found in the system.';
      render(
        <PaginatedTable
          columns={basicColumns}
          data={[]}
          limit={10}
          emptyMessage={customMessage}
          useLegacyPagination={false}
        />
      );

      expect(screen.getByText('No Data')).toBeInTheDocument();
      expect(screen.getByText(customMessage)).toBeInTheDocument();
    });
  });

  describe('Sorting Functionality', () => {
    it('renders sortable columns with sort icons', () => {
      const onSort = vi.fn();
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          onSort={onSort}
          useLegacyPagination={false}
        />
      );

      const nameHeader = screen.getByText('Name').closest('button');
      const emailHeader = screen.getByText('Email').closest('button');
      const ageHeader = screen.getByText('Age').closest('button');
      const activeHeader = screen.getByText('Active');

      expect(nameHeader).toBeInTheDocument();
      expect(emailHeader).toBeInTheDocument();
      expect(ageHeader).toBeInTheDocument();
      expect(activeHeader).not.toHaveAttribute('onClick');
    });

    it('calls onSort when sortable column header is clicked', () => {
      const onSort = vi.fn();
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          onSort={onSort}
          useLegacyPagination={false}
        />
      );

      const nameHeader = screen.getByText('Name').closest('button');
      fireEvent.click(nameHeader!);

      expect(onSort).toHaveBeenCalledWith('name');
    });

    it('shows correct sort direction icons', () => {
      const onSort = vi.fn();
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          sortKey="name"
          sortDirection="asc"
          onSort={onSort}
          useLegacyPagination={false}
        />
      );

      const sortIcon = screen.getByRole('button', { name: /name/i });
      expect(sortIcon).toBeInTheDocument();
    });

    it('shows the sort icon for desc sort direction', () => {
      const onSort = vi.fn();
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          sortKey="name"
          sortDirection="desc"
          onSort={onSort}
          useLegacyPagination={false}
        />
      );

      const sortIcon = screen.getByRole('button', { name: /name/i });
      expect(sortIcon).toBeInTheDocument();
    });

    it('shows default sort icon when column is not being sorted', () => {
      const onSort = vi.fn();
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          sortKey="email"
          sortDirection="asc"
          onSort={onSort}
          useLegacyPagination={false}
        />
      );

      const nameSortIcon = screen.getByRole('button', { name: /name/i });
      expect(nameSortIcon).toBeInTheDocument();
    });
  });

  describe('Legacy Pagination', () => {
    it('renders legacy pagination when useLegacyPagination is true', () => {
      const onNextPage = vi.fn();
      const onPrevPage = vi.fn();
      const onRowsPerPageChange = vi.fn();

      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          pageInfo={mockPageInfo}
          limit={10}
          useLegacyPagination
          onNextPage={onNextPage}
          onPrevPage={onPrevPage}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      );

      expect(screen.getByText('Rows per page')).toBeInTheDocument();
      expect(screen.getAllByDisplayValue('10')[0]).toBeInTheDocument();
    });

    it('does not render legacy pagination when useLegacyPagination is false', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          pageInfo={mockPageInfo}
          limit={10}
          useLegacyPagination={false}
        />
      );

      expect(screen.queryByText('Rows per page')).not.toBeInTheDocument();
    });

    it('passes correct props to LegacyPagination component', () => {
      const onNextPage = vi.fn();
      const onPrevPage = vi.fn();
      const onRowsPerPageChange = vi.fn();

      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          pageInfo={mockPageInfo}
          limit={25}
          useLegacyPagination
          onNextPage={onNextPage}
          onPrevPage={onPrevPage}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      );

      expect(screen.getAllByDisplayValue('25')[0]).toBeInTheDocument();
    });
  });

  describe('Table Structure', () => {
    it('renders table with correct structure and styling', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
      expect(table).toHaveClass('mantine-Table-table');
    });

    it('renders correct number of rows', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      const rows = screen.getAllByRole('row');
      expect(rows).toHaveLength(4);
    });

    it('uses id as key when available', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      const rows = screen.getAllByRole('row');
      expect(rows).toHaveLength(4);
    });

    it('uses index as key when id is not available', () => {
      const dataWithoutId: TestData[] = [
        { name: 'John', email: 'john@example.com', age: 30, isActive: true },
        { name: 'Jane', email: 'jane@example.com', age: 25, isActive: false },
      ];

      render(
        <PaginatedTable
          columns={basicColumns}
          data={dataWithoutId}
          limit={10}
          useLegacyPagination={false}
        />
      );

      const rows = screen.getAllByRole('row');
      expect(rows).toHaveLength(3);
    });
  });

  describe('ScrollArea', () => {
    it('renders ScrollArea with correct height', () => {
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      const scrollArea = screen.getByRole('table').closest('[data-scrollbars]');
      expect(scrollArea).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles empty columns array', () => {
      render(
        <PaginatedTable columns={[]} data={mockData} limit={10} useLegacyPagination={false} />
      );

      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });

    it('handles data with missing properties', () => {
      const incompleteData: TestData[] = [
        { id: '1', name: 'John' },
        { id: '2', email: 'jane@example.com' },
      ];

      render(
        <PaginatedTable
          columns={basicColumns}
          data={incompleteData}
          limit={10}
          useLegacyPagination={false}
        />
      );

      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    });

    it('handles null or undefined values in data', () => {
      const dataWithNulls: TestData[] = [
        { id: '1', name: null, email: 'john@example.com', age: 30, isActive: true },
        { id: '2', name: 'Jane', email: undefined, age: 25, isActive: false },
      ];

      render(
        <PaginatedTable
          columns={basicColumns}
          data={dataWithNulls}
          limit={10}
          useLegacyPagination={false}
        />
      );

      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });
  });

  describe('Column resizing', () => {
    const mockOnSort = vi.fn();
    const widthsKey = 'admin:table-widths:name|email|age|isActive';
    const handle = (name: string) => screen.getByRole('separator', { name });
    // jsdom has no layout, so every header cell measures 100 px wide.
    const pointer = (type: string, clientX: number) =>
      new MouseEvent(type, { bubbles: true, cancelable: true, clientX });
    const drag = (name: string, from: number, to: number) => {
      fireEvent(handle(name), pointer('pointerdown', from));
      fireEvent(handle(name), pointer('pointermove', to));
      fireEvent(handle(name), pointer('pointerup', to));
    };
    const headerWidth = (title: string) => screen.getByText(title).closest('th')!.style.width;
    const renderTable = () =>
      render(
        <PaginatedTable
          columns={sortableColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
          onSort={mockOnSort}
        />
      );

    beforeEach(() => {
      localStorage.clear();
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        width: 100,
      } as DOMRect);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('sizes columns automatically until one is resized', () => {
      renderTable();

      expect(headerWidth('Name')).toBe('');
      expect(screen.getByRole('table').style.tableLayout).toBe('');
    });

    it('widens only the dragged column and remembers it', () => {
      const { unmount } = renderTable();

      drag('Resize Name column', 200, 320);

      expect(headerWidth('Name')).toBe('220px');
      expect(headerWidth('Email')).toBe('100px');
      expect(screen.getByRole('table').style.width).toBe('520px');
      expect(JSON.parse(localStorage.getItem(widthsKey)!)).toMatchObject({ name: 220, email: 100 });

      unmount();
      renderTable();

      expect(headerWidth('Name')).toBe('220px');
    });

    it('stops at the narrowest width', () => {
      renderTable();

      drag('Resize Email column', 500, 0);

      expect(headerWidth('Email')).toBe('48px');
    });

    it('does not sort when a sortable column is resized', () => {
      renderTable();

      drag('Resize Name column', 200, 260);
      fireEvent.click(handle('Resize Name column'));

      expect(mockOnSort).not.toHaveBeenCalled();
    });

    it('leaves the table alone on a click without a drag', () => {
      renderTable();

      drag('Resize Name column', 200, 200);

      expect(headerWidth('Name')).toBe('');
      expect(localStorage.getItem(widthsKey)).toBeNull();
    });

    it('resizes with the arrow keys', () => {
      renderTable();

      fireEvent.keyDown(handle('Resize Age column'), { key: 'ArrowRight' });
      expect(headerWidth('Age')).toBe('116px');

      fireEvent.keyDown(handle('Resize Age column'), { key: 'ArrowLeft', shiftKey: true });
      expect(headerWidth('Age')).toBe('52px');
    });

    it('returns to automatic widths on double-click', () => {
      renderTable();

      drag('Resize Name column', 200, 320);
      fireEvent.doubleClick(handle('Resize Name column'));

      expect(headerWidth('Name')).toBe('');
      expect(screen.getByRole('table').style.tableLayout).toBe('');
      expect(localStorage.getItem(widthsKey)).toBeNull();
    });

    it('ignores widths saved for other columns', () => {
      localStorage.setItem(widthsKey, JSON.stringify({ name: 300 }));
      renderTable();

      expect(headerWidth('Name')).toBe('');
    });
  });

  describe('Column visibility', () => {
    const tableKey = 'name|email|age|isActive';
    const hiddenKey = `admin:hidden-columns:${tableKey}`;
    const widthsKey = `admin:table-widths:${tableKey}`;
    const headers = () => screen.getAllByRole('columnheader').map((th) => th.textContent);
    const renderTable = () =>
      render(
        <PaginatedTable
          columns={basicColumns}
          data={mockData}
          limit={10}
          useLegacyPagination={false}
        />
      );
    const openMenu = () => fireEvent.click(screen.getByRole('button', { name: /^Columns/ }));
    // jsdom has no layout, so Mantine takes the button for scrolled away and hides the panel.
    const checkbox = (name: string) => screen.findByRole('checkbox', { name, hidden: true });
    const toggle = async (name: string) => fireEvent.click(await checkbox(name));

    beforeEach(() => localStorage.clear());

    it('puts the Columns button in the page toolbar slot when there is one', () => {
      const slot = document.createElement('div');
      slot.id = TABLE_COLUMNS_SLOT_ID;
      document.body.appendChild(slot);
      try {
        renderTable();
        expect(slot).toContainElement(screen.getByRole('button', { name: /^Columns/ }));
      } finally {
        slot.remove();
      }
    });

    it('hides a column with its cells and remembers it', async () => {
      const { unmount } = renderTable();
      expect(headers()).toEqual(['Name', 'Email', 'Age', 'Active']);

      openMenu();
      await toggle('Email');

      expect(headers()).toEqual(['Name', 'Age', 'Active']);
      expect(screen.queryByText('jane@example.com')).not.toBeInTheDocument();
      expect(screen.getByLabelText('1 hidden')).toBeInTheDocument();
      expect(await checkbox('Email')).not.toBeChecked();

      unmount();
      renderTable();

      expect(headers()).toEqual(['Name', 'Age', 'Active']);
    });

    it('shows all columns again', async () => {
      localStorage.setItem(hiddenKey, JSON.stringify(['name', 'age']));
      renderTable();
      expect(headers()).toEqual(['Email', 'Active']);

      openMenu();
      fireEvent.click(
        await screen.findByRole('button', { name: 'Show all columns', hidden: true })
      );

      expect(headers()).toEqual(['Name', 'Email', 'Age', 'Active']);
      expect(localStorage.getItem(hiddenKey)).toBeNull();
    });

    it('keeps the last visible column', async () => {
      localStorage.setItem(hiddenKey, JSON.stringify(['name', 'age', 'isActive']));
      renderTable();

      openMenu();

      expect(await checkbox('Email')).toBeDisabled();
      expect(await checkbox('Name')).toBeEnabled();
    });

    it.each([
      ['broken JSON', '{'],
      ['another shape', '{"name":true}'],
      ['unknown columns', '["gone"]'],
      ['every column', '["name","email","age","isActive"]'],
    ])('shows every column when the stored value is %s', (_, stored) => {
      localStorage.setItem(hiddenKey, stored);
      renderTable();

      expect(headers()).toEqual(['Name', 'Email', 'Age', 'Active']);
    });

    it('keeps the widths of a resized table', async () => {
      const widths = { name: 200, email: 150, age: 100, isActive: 80 };
      localStorage.setItem(widthsKey, JSON.stringify(widths));
      renderTable();

      openMenu();
      await toggle('Email');
      expect(screen.getByRole('table').style.width).toBe('380px');

      await toggle('Email');
      expect(screen.getByRole('table').style.width).toBe('530px');
      expect(JSON.parse(localStorage.getItem(widthsKey)!)).toEqual(widths);
    });

    it('gives a width to a column that was hidden before the first resize', async () => {
      localStorage.setItem(hiddenKey, JSON.stringify(['email']));
      localStorage.setItem(widthsKey, JSON.stringify({ name: 200, age: 100, isActive: 80 }));
      renderTable();

      openMenu();
      await toggle('Email');

      expect(screen.getAllByRole('columnheader')[0].style.width).toBe('200px');
      expect(screen.getByRole('table').style.width).toBe('540px');
    });
  });
});
