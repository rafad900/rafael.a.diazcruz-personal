import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Contact from './Contact';

const fill = () => {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there' } });
};

test('posts the message to Web3Forms and shows a confirmation', async () => {
  const fetchImpl = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
  render(<Contact formKey="test-key" fetchImpl={fetchImpl} />);
  fill();
  fireEvent.click(screen.getByRole('button', { name: /send message/i }));

  expect(await screen.findByText('Message sent. Thanks for reaching out!')).toBeTruthy();
  const [url, options] = fetchImpl.mock.calls[0];
  expect(url).toBe('https://api.web3forms.com/submit');
  expect(JSON.parse(options.body)).toMatchObject({
    access_key: 'test-key',
    name: 'Ada',
    email: 'ada@example.com',
    message: 'Hello there',
  });
});

test('shows an error when sending fails', async () => {
  render(
    <Contact
      formKey="test-key"
      fetchImpl={jest
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ success: false, message: 'Invalid key' }) })}
    />,
  );
  fill();
  fireEvent.click(screen.getByRole('button', { name: /send message/i }));
  expect(await screen.findByRole('alert')).toBeTruthy();
});
