import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('shows the reserve and lets visitors change the site language', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Find your kind of wild.' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /the lookout.*personality quiz/i })).toHaveAttribute('href', '#quiz');
  fireEvent.click(screen.getByRole('button', { name: 'Русский' }));
  expect(screen.getByRole('heading', { name: 'Найди свою дикую птицу.' })).toBeInTheDocument();
});
