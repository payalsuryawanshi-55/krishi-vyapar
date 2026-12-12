import { act } from 'react';
import { createRoot } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from 'vitest';

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));

const toastMock = vi.hoisted(() => ({
  error: vi.fn(),
  success: vi.fn(),
}));

vi.mock('../services/api', () => ({ default: apiMock }));
vi.mock('sonner', () => ({ toast: toastMock }));
vi.mock('../hooks/useLanguage', () => ({
  useLanguage: () => ({
    t: {
      farmers: 'Farmers',
      addFarmer: 'Add Farmer',
    },
  }),
}));
vi.mock('../components/HistoricalFilters', () => ({
  default: () => null,
}));

import FarmersPage from './FarmersPage';

const roots = [];

const renderPage = async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);

  await act(async () => {
    root.render(<FarmersPage />);
  });

  return container;
};

const openFarmerForm = async (container) => {
  const button = Array.from(container.querySelectorAll('button')).find(
    (item) => item.textContent.includes('Add Farmer')
  );

  await act(async () => {
    button.click();
  });
};

const fillInput = async (container, placeholder, value) => {
  const input = Array.from(container.querySelectorAll('input')).find(
    (item) => item.placeholder === placeholder
  );

  await act(async () => {
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    ).set;
    valueSetter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const submitFarmerForm = async (container) => {
  const form = container.querySelector('form');

  await act(async () => {
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
  });
};

const fillValidFarmer = async (container, overrides = {}) => {
  const values = {
    'Farmer Name': 'Ram',
    '10-digit Mobile': '9876543210',
    Village: 'Village',
    District: 'District',
    ...overrides,
  };

  for (const [placeholder, value] of Object.entries(values)) {
    await fillInput(container, placeholder, value);
  }
};

beforeEach(() => {
  apiMock.get.mockReset();
  apiMock.post.mockReset();
  toastMock.error.mockReset();
  toastMock.success.mockReset();
  apiMock.get.mockImplementation((url) => {
    if (url.startsWith('/farmers')) {
      return Promise.resolve({ data: { data: { farmers: [] } } });
    }
    return Promise.resolve({ data: { data: { seasons: [] } } });
  });
  apiMock.post.mockResolvedValue({ data: {} });
  vi.stubGlobal('setSeasons', vi.fn());
});

afterEach(async () => {
  await act(async () => {
    roots.splice(0).forEach((root) => root.unmount());
  });
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('FarmersPage required-field validation', () => {
  test.each([
    ['Farmer Name', ''],
    ['Farmer Name', '   '],
    ['10-digit Mobile', ''],
    ['10-digit Mobile', '   '],
    ['Village', ''],
    ['Village', '   '],
    ['District', ''],
    ['District', '   '],
  ])('rejects empty or whitespace-only %s', async (placeholder, value) => {
    const container = await renderPage();
    await openFarmerForm(container);
    await fillValidFarmer(container, { [placeholder]: value });
    await submitFarmerForm(container);

    expect(apiMock.post).not.toHaveBeenCalled();
    expect(toastMock.error).toHaveBeenCalledWith('Error registering farmer');
  });

  test('preserves the existing API payload for valid farmer input', async () => {
    const container = await renderPage();
    await openFarmerForm(container);
    await fillValidFarmer(container, {
      'Farmer Name': '  Ram  ',
      Village: '  Village  ',
    });
    await submitFarmerForm(container);

    expect(apiMock.post).toHaveBeenCalledWith('/farmers', {
      name: '  Ram  ',
      mobile: '9876543210',
      village: '  Village  ',
      district: 'District',
      state: 'Madhya Pradesh',
    });
    expect(toastMock.success).toHaveBeenCalledWith('Farmer registered');
  });
});
