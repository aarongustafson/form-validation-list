export interface FormValidationListValidatedDetail {
	readonly isValid: boolean;
	readonly matchedRules: number;
	readonly totalRules: number;
	readonly field: HTMLElement;
}

export interface FormValidationListEventMap extends HTMLElementEventMap {
	'form-validation-list:validated': CustomEvent<FormValidationListValidatedDetail>;
}

export declare class FormValidationListElement extends HTMLElement {
	get announcementMessage(): string | null;
	set announcementMessage(value: string | null | undefined);
	get ruleMatchedMessage(): string | null;
	set ruleMatchedMessage(value: string | null | undefined);
	get ruleUnmatchedMessage(): string | null;
	set ruleUnmatchedMessage(value: string | null | undefined);
	get ['for'](): string | null;
	set ['for'](value: string | null | undefined);
	get fieldId(): string | null;
	set fieldId(value: string | null | undefined);
	get triggerEvent(): string;
	set triggerEvent(value: string | null | undefined);
	get inputThrottle(): number;
	set inputThrottle(value: number | string | null | undefined);
	get eachDelay(): number;
	set eachDelay(value: number | string | null | undefined);
	get fieldInvalidClass(): string;
	set fieldInvalidClass(value: string | null | undefined);
	get fieldValidClass(): string;
	set fieldValidClass(value: string | null | undefined);
	get ruleUnmatchedClass(): string;
	set ruleUnmatchedClass(value: string | null | undefined);
	get ruleMatchedClass(): string;
	set ruleMatchedClass(value: string | null | undefined);
	get ruleMatchedIcon(): string | null;
	set ruleMatchedIcon(value: string | null | undefined);
	get ruleUnmatchedIcon(): string | null;
	set ruleUnmatchedIcon(value: string | null | undefined);
	get ruleMatchedAlt(): string;
	set ruleMatchedAlt(value: string | null | undefined);
	get ruleUnmatchedAlt(): string;
	set ruleUnmatchedAlt(value: string | null | undefined);
	get announcement(): string;
	set announcement(value: string | null | undefined);
	get validationMessage(): string | null;
	set validationMessage(value: string | null | undefined);
	validate(): boolean;
	get isValid(): boolean;

	addEventListener<K extends keyof FormValidationListEventMap>(
		type: K,
		listener: (
			this: FormValidationListElement,
			event: FormValidationListEventMap[K],
		) => unknown,
		options?: boolean | AddEventListenerOptions,
	): void;
	addEventListener(
		type: string,
		listener: EventListenerOrEventListenerObject | null,
		options?: boolean | AddEventListenerOptions,
	): void;
	removeEventListener<K extends keyof FormValidationListEventMap>(
		type: K,
		listener: (
			this: FormValidationListElement,
			event: FormValidationListEventMap[K],
		) => unknown,
		options?: boolean | EventListenerOptions,
	): void;
	removeEventListener(
		type: string,
		listener: EventListenerOrEventListenerObject | null,
		options?: boolean | EventListenerOptions,
	): void;
}

declare global {
	interface HTMLElementTagNameMap {
		'form-validation-list': FormValidationListElement;
	}
}
