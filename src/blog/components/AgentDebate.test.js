import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import AgentDebate from './AgentDebate';
import createDebateWorker from './createDebateWorker';

jest.mock('./createDebateWorker', () => jest.fn());

let worker;

beforeEach(() => {
  worker = { postMessage: jest.fn(), terminate: jest.fn() };
  createDebateWorker.mockReset();
  createDebateWorker.mockReturnValue(worker);
});

test('displays generated turns and permits another debate', () => {
  render(<AgentDebate />);
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  expect(worker.postMessage).toHaveBeenCalledWith({ topic: 'Should cities prioritize public transit over parking?' });
  act(() => worker.onmessage({ data: { type: 'start', role: 'for' } }));
  expect(screen.getByText('Thinking...')).toBeTruthy();
  act(() => worker.onmessage({ data: { type: 'complete', turn: { id: 'for', text: 'A generated argument' } } }));
  expect(screen.getByText('A generated argument')).toBeTruthy();
  act(() => worker.onmessage({ data: { type: 'done' } }));
  expect(screen.getByRole('button', { name: 'Start debate' }).disabled).toBe(false);
});

test('displays measured token and latency telemetry', () => {
  render(<AgentDebate />);
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  act(() => worker.onmessage({ data: { type: 'start', role: 'for' } }));
  act(() => worker.onmessage({ data: {
    type: 'token',
    role: 'for',
    generatedTokens: 12,
    elapsedMs: 3000,
    firstTokenMs: 500,
    tokensPerSecond: 4,
  } }));

  expect(screen.getByRole('heading', { name: 'Runtime telemetry' })).toBeTruthy();
  expect(screen.getByText('12 in current role')).toBeTruthy();
  expect(screen.getByText('4.0 tok/s')).toBeTruthy();
  expect(screen.getByText('500 ms')).toBeTruthy();
});

test('stops the worker and allows a fresh run', () => {
  render(<AgentDebate />);
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
  expect(worker.terminate).toHaveBeenCalledTimes(1);
  act(() => worker.onerror({ preventDefault: jest.fn() }));
  expect(screen.getByText('Debate stopped.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  expect(createDebateWorker).toHaveBeenCalledTimes(2);
});

test('reports model errors without disabling retry', () => {
  render(<AgentDebate />);
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  act(() => worker.onmessage({ data: { type: 'error' } }));
  expect(worker.terminate).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Start debate' }).disabled).toBe(false);
});

test('terminates an active worker when leaving the page', () => {
  const { unmount } = render(<AgentDebate />);
  fireEvent.click(screen.getByRole('button', { name: 'Start debate' }));
  unmount();
  expect(worker.terminate).toHaveBeenCalledTimes(1);
});

test('describes the model, runtime, and role workflow', () => {
  render(<AgentDebate />);
  expect(screen.getByRole('heading', { name: 'How the debate works' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Transformers.js' })).toBeTruthy();
  expect(screen.getByText(/neither LangChain nor LangGraph/)).toBeTruthy();
});