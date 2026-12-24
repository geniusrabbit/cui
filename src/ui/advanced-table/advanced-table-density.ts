export type AdvancedTableDensity = 'sm' | 'md' | 'lg' | 'xl';

type AdvancedTableDensityClasses = {
  headerCell: string;
  bodyCell: string;
  selectionHeaderCell: string;
  selectionBodyCell: string;
  emptyCell: string;
  loadingCell: string;
  selectionColumn: string;
};

/** `lg` matches the original table spacing (`px-4 py-3` header, `px-4 py-4` body). */
export const advancedTableDensityClasses: Record<AdvancedTableDensity, AdvancedTableDensityClasses> = {
  sm: {
    headerCell: 'px-2 py-1.5',
    bodyCell: 'px-2 py-2',
    selectionHeaderCell: 'py-1.5',
    selectionBodyCell: 'py-2',
    emptyCell: 'px-2 py-4',
    loadingCell: 'px-2 py-5',
    selectionColumn: 'w-10 px-1',
  },
  md: {
    headerCell: 'px-3 py-2',
    bodyCell: 'px-3 py-3',
    selectionHeaderCell: 'py-2',
    selectionBodyCell: 'py-3',
    emptyCell: 'px-3 py-5',
    loadingCell: 'px-3 py-6',
    selectionColumn: 'w-11 px-1.5',
  },
  lg: {
    headerCell: 'px-4 py-3',
    bodyCell: 'px-4 py-4',
    selectionHeaderCell: 'py-3',
    selectionBodyCell: 'py-4',
    emptyCell: 'px-4 py-6',
    loadingCell: 'px-4 py-8',
    selectionColumn: 'w-12 px-2',
  },
  xl: {
    headerCell: 'px-5 py-4',
    bodyCell: 'px-5 py-5',
    selectionHeaderCell: 'py-4',
    selectionBodyCell: 'py-5',
    emptyCell: 'px-5 py-8',
    loadingCell: 'px-5 py-10',
    selectionColumn: 'w-14 px-3',
  },
};

export function resolveAdvancedTableDensity(density: AdvancedTableDensity = 'md') {
  return advancedTableDensityClasses[density];
}
