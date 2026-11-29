import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders the prediction interface', () => {
  render(<App />);

  expect(
    screen.getByRole('heading', { name: /career outcome prediction/i })
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /upload and predict/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
});

test('shows the login form for protected pages when logged out', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /my profile/i }));

  expect(screen.getByRole('heading', { name: /log in with your mobile/i })).toBeInTheDocument();
});
