import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import LocalChat from './LocalChat';
import createChatWorker from './createChatWorker';

jest.mock('./createChatWorker', () => jest.fn());

let worker;
const renderChat = () => {
  const Harness = () => {
    const [messages, setMessages] = React.useState([]);
    return <LocalChat messages={messages} setMessages={setMessages} />;
  };
  return render(<Harness />);
};

beforeEach(() => {
  worker = { postMessage: jest.fn(), terminate: jest.fn() };
  createChatWorker.mockReset();
  createChatWorker.mockReturnValue(worker);
});

test('sends an in-memory message and displays streamed output', () => {
  renderChat();
  expect(screen.getByText(/runs locally in your browser, on your machine/i)).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello local model' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
  expect(worker.postMessage).toHaveBeenCalledWith(expect.objectContaining({
    messages: expect.arrayContaining([expect.objectContaining({ role: 'user', content: 'Hello local model' })]),
  }));
  act(() => worker.onmessage({ data: { type: 'chunk', chunk: 'Hello back' } }));
  expect(screen.getByText('Hello back')).toBeTruthy();
  act(() => worker.onmessage({ data: { type: 'done', text: 'Hello back from SmolLM2' } }));
  expect(screen.getByText('Hello back from SmolLM2')).toBeTruthy();
});

test('submits with Enter while Shift+Enter keeps a newline', () => {
  renderChat();
  const input = screen.getByLabelText('Message');
  fireEvent.change(input, { target: { value: 'First line' } });
  fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
  expect(worker.postMessage).not.toHaveBeenCalled();
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(worker.postMessage).toHaveBeenCalledTimes(1);
});

test('stops generation and clears the conversation', () => {
  renderChat();
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'A question' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
  fireEvent.click(screen.getByRole('button', { name: 'Stop generation' }));
  expect(worker.terminate).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(screen.queryByText('A question')).toBeNull();
  expect(screen.getByText('Start a local conversation')).toBeTruthy();
});
