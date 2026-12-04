import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
	document.body.replaceChildren();
	vi.useRealTimers();
});

function fixture(value = '') {
	document.body.innerHTML = `
		<form id="owner"></form>
		<p id="hint">Keep this description.</p>
		<input id="reset-field" form="owner" value="${value}" aria-describedby="hint">`;
	const host = document.createElement('form-validation-list');
	host.setAttribute('for', 'reset-field');
	host.setAttribute('input-throttle', '80');
	host.setAttribute('each-delay', '30');
	host.innerHTML =
		'<ul><li data-pattern="[A-Z]">Capital</li><li data-pattern="[0-9]">Number</li></ul>';
	document.body.append(host);
	return {
		form: document.querySelector('form'),
		field: document.querySelector('input'),
		host,
	};
}

it('coalesces resets and restores the initial empty state without replacing nodes', () => {
	vi.useFakeTimers();
	const { form, field, host } = fixture();
	field.value = 'bad';
	field.dispatchEvent(new Event('input'));
	vi.advanceTimersByTime(80);
	expect(field.validationMessage).not.toBe('');
	const rules = [...host.querySelectorAll('[data-pattern]')];
	const region = host.querySelector('[aria-live]');
	const listener = vi.fn();
	host.addEventListener('form-validation-list:validated', listener);
	form.reset();
	form.reset();
	vi.runAllTimers();
	expect(field.value).toBe('');
	expect(host.isValid).toBe(false);
	expect(field.validationMessage).toBe('');
	expect(field.className).toBe('');
	expect(host.classList.contains('has-value')).toBe(false);
	expect([...host.querySelectorAll('[data-pattern]')]).toEqual(rules);
	for (const rule of rules) {
		expect(rule.className).toBe('');
		expect(rule.querySelector('[data-matched]')).toBeNull();
		expect(
			rule.querySelector('.form-validation-list-rule-state').textContent,
		).toBe('');
	}
	expect(host.querySelector('[aria-live]')).toBe(region);
	expect(region.textContent).toBe('');
	expect(field.getAttribute('aria-describedby').split(' ')).toEqual([
		'hint',
		host.querySelector('ul').id,
	]);
	expect(listener).not.toHaveBeenCalled();
});

it('validates restored nonempty defaults once and ignores prevented resets', () => {
	vi.useFakeTimers();
	const { form, field, host } = fixture('A1');
	field.value = 'bad';
	host.validate();
	const listener = vi.fn();
	host.addEventListener('form-validation-list:validated', listener);
	const prevent = (event) => event.preventDefault();
	form.addEventListener('reset', prevent);
	form.dispatchEvent(new Event('reset', { bubbles: true, cancelable: true }));
	vi.runAllTimers();
	expect(host.isValid).toBe(false);
	expect(field.value).toBe('bad');
	expect(listener).not.toHaveBeenCalled();
	form.removeEventListener('reset', prevent);
	form.reset();
	form.reset();
	vi.runAllTimers();
	expect(host.isValid).toBe(true);
	expect(field.validationMessage).toBe('');
	expect(listener).toHaveBeenCalledTimes(1);
	expect(listener.mock.calls[0][0].detail).toMatchObject({
		isValid: true,
		matchedRules: 2,
		totalRules: 2,
		field,
	});
});

it('cancels reset work on disconnect and uses the field’s current native form owner', () => {
	vi.useFakeTimers();
	const { form, field, host } = fixture('A1');
	const listener = vi.fn();
	host.addEventListener('form-validation-list:validated', listener);
	form.reset();
	host.remove();
	vi.runAllTimers();
	expect(listener).not.toHaveBeenCalled();
	const other = document.createElement('form');
	other.id = 'other-owner';
	document.body.append(other, host);
	listener.mockClear();
	field.setAttribute('form', other.id);
	field.value = 'bad';
	host.validate();
	listener.mockClear();
	form.reset();
	vi.runAllTimers();
	expect(host.isValid).toBe(false);
	expect(listener).not.toHaveBeenCalled();
	other.reset();
	vi.runAllTimers();
	expect(host.isValid).toBe(true);
	expect(listener).toHaveBeenCalledTimes(1);
});
