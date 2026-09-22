import {
  describe,
  expect,
  it,
} from 'vitest';

import { fieldProps } from './fieldUtils.ts';

describe('fieldProps', () => {
  it('is invalid because it holds an error, without being told twice', () => {
    expect(fieldProps('f', { hasError: true }).invalid).toBe(true);
  });

  it('lets a caller say a field with an error is not invalid', () => {
    expect(fieldProps('f', {
      hasError: true,
      invalid: false,
    }).invalid).toBe(false);
  });

  it('points aria-errormessage at the error it renders, and only while invalid', () => {
    const shown = fieldProps('f', { hasError: true }).getControlProps();
    const silenced = fieldProps('f', {
      hasError: true,
      invalid: false,
    }).getControlProps();

    expect(shown['aria-errormessage']).toBe('f-error');
    expect(shown['aria-invalid']).toBe('true');
    expect(silenced['aria-errormessage']).toBeUndefined();
  });

  it('names no description when it holds none', () => {
    expect(fieldProps('f', {}).getControlProps()['aria-describedby']).toBeUndefined();
  });

  it('gives the hint and the error separate ids, because they are separate relationships', () => {
    const api = fieldProps('f', {
      hasHint: true,
      hasError: true,
    });

    expect(api.getHintProps().id).toBe('f-hint');
    expect(api.getErrorProps().id).toBe('f-error');
    expect(api.getControlProps()['aria-describedby']).toBe('f-hint');
  });

  it('marks the error as an alert so it is announced when it appears', () => {
    expect(fieldProps('f', { hasError: true }).getErrorProps().role).toBe('alert');
  });
});
