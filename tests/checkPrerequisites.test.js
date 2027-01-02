import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkBun,
  checkDocker,
  isSupportedNodeVersion,
  checkNodeVersion,
} from '../utils/checkPrerequisites.js';

describe('Node.js version check', () => {
  it('accepts supported Node.js versions (20.19+, 22.12+, and newer)', () => {
    assert.equal(isSupportedNodeVersion('20.19.0'), true);
    assert.equal(isSupportedNodeVersion('20.20.1'), true);
    assert.equal(isSupportedNodeVersion('22.12.0'), true);
    assert.equal(isSupportedNodeVersion('22.15.3'), true);
    assert.equal(isSupportedNodeVersion('24.0.0'), true);
  });

  it('rejects unsupported Node.js versions (<20.19, 21.x, <22.12)', () => {
    assert.equal(isSupportedNodeVersion('18.17.0'), false);
    assert.equal(isSupportedNodeVersion('20.18.9'), false);
    assert.equal(isSupportedNodeVersion('21.7.0'), false);
    assert.equal(isSupportedNodeVersion('22.11.0'), false);
  });

  it('exits with code 1 and prints an error for unsupported versions', () => {
    // Mock process.exit and console.error so the test doesn't actually terminate
    const exitMock = mock.method(process, 'exit', () => {});
    const errorMock = mock.method(console, 'error', () => {});

    try {
      checkNodeVersion('18.0.0');

      assert.equal(exitMock.mock.callCount(), 1);
      assert.deepEqual(exitMock.mock.calls[0].arguments, [1]);
      assert.equal(errorMock.mock.callCount(), 1);
      assert.match(
        errorMock.mock.calls[0].arguments[0],
        /Unsupported Node\.js v18\.0\.0/
      );
      assert.match(
        errorMock.mock.calls[0].arguments[0],
        /node-v24\.22\.1-win-x64\.zip/
      );
    } finally {
      // Restore originals after the test
      exitMock.mock.restore();
      errorMock.mock.restore();
    }
  });

  it('does not exit or log an error for a supported version', () => {
    const exitMock = mock.method(process, 'exit', () => {});
    const errorMock = mock.method(console, 'error', () => {});

    try {
      checkNodeVersion('22.12.0');

      assert.equal(exitMock.mock.callCount(), 0);
      assert.equal(errorMock.mock.callCount(), 0);
    } finally {
      exitMock.mock.restore();
      errorMock.mock.restore();
    }
  });
});

describe('optional runtime prerequisite checks', () => {
  it('returns true when Docker is available', () => {
    const run = () => {};
    assert.equal(checkDocker(run), true);
  });

  it('returns false and warns when Docker is unavailable', () => {
    const warnMock = mock.method(console, 'warn', () => {});
    try {
      assert.equal(checkDocker(() => { throw new Error('missing'); }), false);
      assert.equal(warnMock.mock.callCount(), 1);
      assert.match(warnMock.mock.calls[0].arguments[0], /Docker does not appear to be installed or running/);
      assert.match(warnMock.mock.calls[0].arguments[0], /docker\.com\/products\/docker-desktop/);
    } finally {
      warnMock.mock.restore();
    }
  });

  it('returns true when Bun is available', () => {
    assert.equal(checkBun(() => {}), true);
  });

  it('returns false and warns when Bun is unavailable', () => {
    const warnMock = mock.method(console, 'warn', () => {});
    try {
      assert.equal(checkBun(() => { throw new Error('missing'); }), false);
      assert.equal(warnMock.mock.callCount(), 1);
      assert.match(warnMock.mock.calls[0].arguments[0], /Bun is not installed or not available/);
      assert.match(warnMock.mock.calls[0].arguments[0], /bun\.sh/);
    } finally {
      warnMock.mock.restore();
    }
  });
});