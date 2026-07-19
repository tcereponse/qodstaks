// retrofit.test.tsx - Qodstaks
import React from 'react';
import { render } from '@testing-library/react';
import RetrofitTab from './RetrofitTab';

describe('RetrofitTab', () => {
  it('renders Tiger AI Retrofit UI', () => {
    const { getByText } = render(<RetrofitTab />);
    expect(getByText('Tiger AI - Retrofit')).toBeInTheDocument();
    expect(getByText('Upgrade, refactor, and enhance your workspace with Tiger AI.')).toBeInTheDocument();
  });
});
