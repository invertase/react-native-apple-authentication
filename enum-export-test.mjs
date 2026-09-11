import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

function dataModule(source) {
  return 'data:text/javascript,' + encodeURIComponent(source);
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'react-native') {
      return {
        url: dataModule(`
export const NativeModules = {};
export class NativeEventEmitter {
  constructor() {}
  addListener() { return { remove() {} }; }
}
`),
        shortCircuit: true,
      };
    }
    if (specifier === './AppleButton') {
      return {
        url: dataModule(`
const AppleButton = function AppleButton() { return null; };
export default AppleButton;
`),
        shortCircuit: true,
      };
    }
    if (
      context.parentURL &&
      context.parentURL.includes('/lib/') &&
      specifier.startsWith('./') &&
      !specifier.endsWith('.js')
    ) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (
      url.startsWith('file:') &&
      url.includes('/lib/') &&
      url.endsWith('.js') &&
      !url.endsWith('/version.js')
    ) {
      return nextLoad(url, { ...context, format: 'module' });
    }
    return nextLoad(url, context);
  },
});

const appleAuthModule = await import('./lib/index.js');

const DECLARED_ENUMS = [
  'AppleButtonType',
  'AppleButtonStyle',
  'AppleError',
  'AppleRequestOperation',
  'AppleRequestScope',
  'AppleRealUserStatus',
  'AppleCredentialState',
  'AndroidResponseType',
  'AndroidScope',
];

test('every declare enum is a runtime named export', () => {
  for (const name of DECLARED_ENUMS) {
    assert.equal(typeof appleAuthModule[name], 'object', `${name} should be exported`);
    assert.notEqual(appleAuthModule[name], null, `${name} should not be null`);
  }
});

test('AppleError matches appleAuth.Error and documented codes', () => {
  const { AppleError, appleAuth } = appleAuthModule;
  assert.deepEqual(AppleError, {
    UNKNOWN: '1000',
    CANCELED: '1001',
    INVALID_RESPONSE: '1002',
    NOT_HANDLED: '1003',
    FAILED: '1004',
  });
  assert.equal(AppleError, appleAuth.Error);
});

test('request, user-status and credential enums match appleAuth namespaces', () => {
  const {
    AppleRequestOperation,
    AppleRequestScope,
    AppleRealUserStatus,
    AppleCredentialState,
    appleAuth,
  } = appleAuthModule;

  assert.deepEqual(AppleRequestOperation, {
    IMPLICIT: 0,
    LOGIN: 1,
    REFRESH: 2,
    LOGOUT: 3,
  });
  assert.equal(AppleRequestOperation, appleAuth.Operation);

  assert.deepEqual(AppleRequestScope, {
    EMAIL: 0,
    FULL_NAME: 1,
  });
  assert.equal(AppleRequestScope, appleAuth.Scope);

  assert.deepEqual(AppleRealUserStatus, {
    UNSUPPORTED: 0,
    UNKNOWN: 1,
    LIKELY_REAL: 2,
  });
  assert.equal(AppleRealUserStatus, appleAuth.UserStatus);

  assert.deepEqual(AppleCredentialState, {
    REVOKED: 0,
    AUTHORIZED: 1,
    NOT_FOUND: 2,
    TRANSFERRED: 3,
  });
  assert.equal(AppleCredentialState, appleAuth.State);
});

test('AppleButton named enums match the shared button constants', () => {
  const { AppleButtonType, AppleButtonStyle } = appleAuthModule;
  assert.deepEqual(AppleButtonType, {
    DEFAULT: 'SignIn',
    SIGN_IN: 'SignIn',
    CONTINUE: 'Continue',
    SIGN_UP: 'SignUp',
  });
  assert.deepEqual(AppleButtonStyle, {
    DEFAULT: 'White',
    WHITE: 'White',
    WHITE_OUTLINE: 'WhiteOutline',
    BLACK: 'Black',
  });
});

test('Android named enums are available without the native module', () => {
  const { AndroidResponseType, AndroidScope, appleAuthAndroid } = appleAuthModule;
  assert.deepEqual(AndroidResponseType, {
    ALL: 'ALL',
    CODE: 'CODE',
    ID_TOKEN: 'ID_TOKEN',
  });
  assert.deepEqual(AndroidScope, {
    ALL: 'ALL',
    EMAIL: 'EMAIL',
    NAME: 'NAME',
  });
  assert.deepEqual(appleAuthAndroid, {});
});
