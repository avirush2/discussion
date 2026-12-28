import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isChat, isSafeOutside, signInAnswer } from './links.js';

const CHAT = 'https://chat.example';

test('only the chat itself stays in the window', () => {
	assert.equal(isChat('https://chat.example/g/1', CHAT), true);
	for (const other of ['https://chat.example.evil.com/', 'http://chat.example/', 'file:///etc/passwd', 'nonsense']) {
		assert.equal(isChat(other, CHAT), false, other);
	}
});

test('the system opens web and mail addresses only', () => {
	assert.equal(isSafeOutside('https://example.com'), true);
	assert.equal(isSafeOutside('mailto:a@example.com'), true);
	for (const unsafe of ['file:///Applications/Calculator.app', 'javascript:alert(1)', 'smb://host/x', '']) {
		assert.equal(isSafeOutside(unsafe), false, unsafe);
	}
});

test('reads the answer to a sign-in', () => {
	assert.deepEqual(signInAnswer('wizcol-chat://signin?state=s1&idToken=a.b%2Bc'), { state: 's1', idToken: 'a.b+c' });
	for (const wrong of ['wizcol-chat://signin?state=s1', 'wizcol-chat://other?state=s1&idToken=x', 'https://signin?state=s1&idToken=x', '--flag']) {
		assert.equal(signInAnswer(wrong), null, wrong);
	}
});
