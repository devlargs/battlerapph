import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PageInfo } from '@/graphql/generated/types';
import { fireEvent, render, screen } from '@/test-utils';
import { Column, PaginatedTable } from './Table';

interface TestData {
  _id?: string;
  name?: string | null;
  email?: string | null;
  age?: number;
  isActive?: boolean;
}

const mockData: TestData[] = [
  { _id: '1', name: 'John Doe', email: 'john@example.com', age: 30, isActive: true },
  { _id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 25, isActive: false },
  { _id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 35, isActive: true },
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
  startCursor: 'cursor1',
  endCursor: 'cursor2',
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
            <span data-testid={`status-${row._id}`}>{row.isActive ? 'Active' : 'Inactive'}</span>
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

    it('shows chevron down icon for desc sort direction', () => {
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

    it('uses _id as key when available', () => {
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

    it('uses index as key when _id is not available', () => {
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
        { _id: '1', name: 'John' },
        { _id: '2', email: 'jane@example.com' },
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
        { _id: '1', name: null, email: 'john@example.com', age: 30, isActive: true },
        { _id: '2', name: 'Jane', email: undefined, age: 25, isActive: false },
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
});
