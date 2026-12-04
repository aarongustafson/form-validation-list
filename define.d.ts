import { FormValidationListElement } from './form-validation-list.js';

export declare function defineFormValidationList(tagName?: string): boolean;

declare global {
	interface HTMLElementTagNameMap {
		'form-validation-list': FormValidationListElement;
	}
}
