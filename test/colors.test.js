import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('displayed demo code', () => {
	it.each(['index.html', 'esm.html', 'unpkg.html'])(
		'%s uses consistent two-space indentation instead of tabs',
		(page) => {
			const blocks = [
				...read(`../demo/${page}`).matchAll(
					/<pre\b[^>]*><code>([\s\S]*?)<\/code><\/pre>/g,
				),
			].map((match) => match[1]);
			expect(blocks.length).toBeGreaterThan(0);
			for (const block of blocks) {
				expect(block).not.toContain('\t');
				for (const line of block.split('\n')) {
					expect(line.match(/^ */)[0].length % 2).toBe(0);
				}
			}
		},
	);

	it('aligns the Spanish component attributes with its for attribute', () => {
		const page = document.createElement('template');
		page.innerHTML = read('../demo/index.html');
		const attributes = page.content
			.querySelector('pre[lang="es"] code')
			.textContent.match(
				/<form-validation-list\n\s+for="contrasena"[\s\S]*?>/,
			)[0]
			.split('\n')
			.slice(1)
			.filter((line) => line.trim() !== '>');
		expect(attributes).toHaveLength(5);
		for (const attribute of attributes)
			expect(attribute).toMatch(/^ {2}\S/);
	});
});

describe('system-color styling contracts', () => {
	it.each(['matched', 'unmatched'])(
		'defaults %s icons to the authored foreground, preserving both color hooks',
		(state) => {
			const source = read('../form-validation-list.js');
			expect(source).toContain(
				`color: var(--rule-${state}-color, var(--validation-${state}-color, currentColor))`,
			);
			const manifest = JSON.parse(read('../custom-elements.json'));
			const property =
				manifest.modules[0].declarations[0].cssProperties.find(
					(entry) => entry.name === `--rule-${state}-color`,
				);
			expect(property.default).toBe('currentColor');
			expect(read('../README.md')).toMatch(
				new RegExp(
					'`--rule-' + state + '-color`\\s*\\|\\s*`currentColor`',
				),
			);
		},
	);

	it('keeps demo surfaces paired, necessary borders visible, and native focus available', () => {
		const localCSS = read('../demo/styles.css');
		const css = read('../demo/demo-shell.css') + localCSS;
		expect(css).not.toMatch(
			/GrayText|SelectedItem|HighlightText|ActiveText/,
		);
		expect(css).not.toMatch(/opacity:\s*0\.8/);
		expect(localCSS).not.toMatch(/:focus-visible/);
		expect(css + read('../form-validation-list.js')).not.toMatch(
			/forced-color-adjust:\s*none/,
		);
		expect(css).toMatch(
			/textarea\s*\{[^}]*border:\s*1px solid currentColor;[^}]*color:\s*FieldText;/,
		);
		expect(css).toMatch(
			/\bbutton\s*\{[^}]*color:\s*ButtonText;[^}]*border:\s*1px solid currentColor;/,
		);
		expect(css).toMatch(/\.demo\s*\{[^}]*color:\s*CanvasText/);
		expect(css).not.toMatch(
			/\.demo-section\s*\{[^}]*(?:\bcolor|\bbackground(?:-[\w-]+)?):/,
		);
	});
});
