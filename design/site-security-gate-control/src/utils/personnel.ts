import type { PersonnelEntry } from '../types/security';

type GroupEntryDetails = Pick<PersonnelEntry, 'category' | 'companyOrRole' | 'hostOrPurpose' | 'entryTime'>;

export function createGroupPersonnelEntries(
  names: string[],
  details: GroupEntryDetails,
  batchId: string,
): PersonnelEntry[] | null {
  const trimmedNames = names.map((name) => name.trim());
  if (trimmedNames.length === 0 || trimmedNames.some((name) => !name)) {
    return null;
  }

  return trimmedNames.map((fullName, index) => ({
    ...details,
    id: `p-${batchId}-${index + 1}`,
    fullName,
    nationalIdOrPass: '',
    exitTime: null,
    photos: [null, null],
    isCustom: true,
  }));
}
