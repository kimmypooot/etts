// Shared option lists for the processing steps
// (the same values the server validates in ProcessSteps).
export const sexOptions = [{ value: '', label: '—' }, { value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }];
export const civilOptions = ['', 'Single', 'Married', 'Widowed', 'Separated', 'Annulled'].map((value) => ({ value, label: value || '—' }));
export const employmentOptions = ['', 'Employed', 'Unemployed', 'Self-Employed', 'Student', 'Retired'].map((value) => ({ value, label: value || '—' }));

