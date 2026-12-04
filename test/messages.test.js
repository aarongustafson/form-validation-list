import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
	document.body.replaceChildren();
	vi.restoreAllMocks();
	vi.useRealTimers();
});

function shared(messages) {
	const script = document.createElement('script');
	script.type = 'application/json';
	script.setAttribute('data-form-validation-list-config', '');
	script.textContent = JSON.stringify(messages);
	document.body.append(script);
	return script;
}

function fixture(id = 'message-field', attributes = {}) {
	const field = document.createElement('input');
	field.id = id;
	field.value = 'a';
	document.body.append(field);
	const host = document.createElement('form-validation-list');
	host.fieldId = id;
	host.inputThrottle = 0;
	host.eachDelay = 0;
	for (const [name, value] of Object.entries(attributes))
		host.setAttribute(name, value);
	host.innerHTML = '<ul><li data-pattern="[A-Z]">Capital</li></ul>';
	document.body.append(host);
	return {
		field,
		host,
		state: host.querySelector('.form-validation-list-rule-state'),
	};
}

it('resolves each key from canonical instance, legacy instance, shared then built-in messages', () => {
	shared({
		'validation-message': '{total} needed; {matched} matched',
		'rule-unmatched-message': 'Shared pending',
		'announcement-message': '{total} total; {matched} matched',
	});
	const first = fixture('first', {
		'rule-unmatched-alt': 'Legacy pending',
		'rule-unmatched-message': 'Instance pending',
	});
	const second = fixture('second');
	expect(first.state.textContent.trim()).toBe('Instance pending');
	expect(second.state.textContent.trim()).toBe('Shared pending');
	expect(first.field.validationMessage).toBe('1 needed; 0 matched');
	first.host.ruleUnmatchedMessage = null;
	expect(first.state.textContent.trim()).toBe('Legacy pending');
	first.host.removeAttribute('rule-unmatched-alt');
	expect(first.state.textContent.trim()).toBe('Shared pending');
	first.field.value = 'A';
	first.host.validate();
	expect(first.state.textContent.trim()).toBe('Criteria met');
	second.field.dispatchEvent(new Event('input'));
	expect(second.host.querySelector('[aria-live]').textContent).toBe(
		'1 total; 0 matched',
	);
});

it('suppresses canonical empty messages and preserves legacy empty-property reset behavior', () => {
	const { field, host, state } = fixture();
	host.ruleUnmatchedMessage = '';
	expect(host.getAttribute('rule-unmatched-message')).toBe('');
	expect(state.textContent).toBe('');
	host.announcementMessage = '';
	field.dispatchEvent(new Event('input'));
	expect(host.querySelector('[aria-live]').textContent).toBe('');
	host.ruleUnmatchedMessage = undefined;
	expect(state.textContent.trim()).toBe('Criteria not met');
	host.ruleUnmatchedAlt = '';
	expect(host.hasAttribute('rule-unmatched-alt')).toBe(false);
	host.validationMessage = '';
	expect(field.validationMessage).not.toBe('');
});

it('relabels literal text in place without changing the existing typing/blur announcement gates', () => {
	vi.useFakeTimers();
	const { field, host, state } = fixture();
	field.focus();
	const rule = host.querySelector('[data-pattern]');
	const region = host.querySelector('[aria-live]');
	const listId = host.querySelector('ul').id;
	const listener = vi.fn();
	host.addEventListener('form-validation-list:validated', listener);
	host.ruleUnmatchedMessage = '<em>Pending</em>';
	expect(state.textContent.trim()).toBe('<em>Pending</em>');
	expect(state.querySelector('em')).toBeNull();
	expect(host.querySelector('[data-pattern]')).toBe(rule);
	expect(document.activeElement).toBe(field);
	expect(listener).not.toHaveBeenCalled();
	host.announcementMessage = 'Now {matched}/{total}';
	expect(region.textContent).toBe('');
	field.dispatchEvent(new Event('input'));
	expect(region.textContent).toBe('Now 0/1');
	expect(field.hasAttribute('aria-describedby')).toBe(false);
	host.announcementMessage = 'Next {total}/{matched}';
	expect(region.textContent).toBe('Now 0/1');
	field.blur();
	expect(region.textContent).toBe('');
	vi.advanceTimersByTime(199);
	expect(field.hasAttribute('aria-describedby')).toBe(false);
	vi.advanceTimersByTime(1);
	expect(field.getAttribute('aria-describedby')).toBe(listId);
});

it('rereads shared defaults on validate, retaining working messages after an invalid update', () => {
	const script = shared({ 'rule-unmatched-message': 'Before' });
	const { host, state } = fixture();
	script.textContent = JSON.stringify({ 'rule-unmatched-message': 'After' });
	host.validate();
	expect(state.textContent.trim()).toBe('After');
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	script.textContent = '{"unexpected":"No"}';
	expect(host.validate()).toBe(false);
	expect(error).toHaveBeenCalled();
	expect(state.textContent.trim()).toBe('After');
});

it.each([
	'not JSON',
	'[]',
	'{"announcement-message":1}',
	'{"validation-message":""}',
	'{"announcement-message":"{unknown}"}',
])(
	'reports invalid initial shared configuration without enhancing: %s',
	(text) => {
		const script = shared({});
		script.textContent = text;
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const { field, host } = fixture();
		expect(error).toHaveBeenCalled();
		expect(host.querySelector('[aria-live]')).toBeNull();
		expect(field.validationMessage).toBe('');
	},
);

it('replays canonical own properties through their setters on connection', () => {
	const host = document.createElement('form-validation-list');
	Object.defineProperty(host, 'announcementMessage', {
		value: '',
		configurable: true,
		writable: true,
	});
	Object.defineProperty(host, 'ruleMatchedMessage', {
		value: 'Done',
		configurable: true,
		writable: true,
	});
	document.body.append(host);
	expect(host.getAttribute('announcement-message')).toBe('');
	expect(host.getAttribute('rule-matched-message')).toBe('Done');
	expect(Object.hasOwn(host, 'announcementMessage')).toBe(false);
});

it.each([
	{ type: 'text/plain' },
	{ src: '/messages.json' },
	{ 'data-form-validation-list-config': 'named' },
])('rejects unsupported shared script attributes: %o', (attributes) => {
	const script = shared({});
	for (const [name, value] of Object.entries(attributes))
		script.setAttribute(name, value);
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	const { host } = fixture();
	expect(error).toHaveBeenCalled();
	expect(host.querySelector('[aria-live]')).toBeNull();
});

it('rejects duplicate shared defaults rather than choosing an ambiguous source', () => {
	shared({});
	shared({});
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	const { host } = fixture();
	expect(error).toHaveBeenCalled();
	expect(host.querySelector('[aria-live]')).toBeNull();
});
