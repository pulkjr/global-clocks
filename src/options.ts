import {Joi} from '@docusaurus/utils-validation';
import type {OptionValidationContext} from '@docusaurus/types';

export type ClockConfig = {
  /** Display name, e.g. "SD-DC1 (San Diego)". */
  label: string;
  /** IANA time zone, e.g. "America/Los_Angeles". */
  timeZone: string;
};

export type PluginOptions = {
  id: string;
  /** Default clocks shown to visitors who have not customized their list. */
  clocks: ClockConfig[];
  /** Default time format. Visitors can toggle it in the popup. */
  hour12: boolean;
  /** Show a pinned row for the visitor's own time at the top of the popup. */
  showLocal: boolean;
  /** Let visitors add, rename, reorder and remove clocks (saved in localStorage). */
  allowUserEdits: boolean;
  /** localStorage key used to persist the visitor's clocks. */
  storageKey: string;
  /** Popup heading. */
  title: string;
};

export type Options = Partial<PluginOptions>;

export const DEFAULT_OPTIONS: Omit<PluginOptions, 'id'> = {
  clocks: [
    {label: 'New York', timeZone: 'America/New_York'},
    {label: 'London', timeZone: 'Europe/London'},
    {label: 'Tokyo', timeZone: 'Asia/Tokyo'},
  ],
  hour12: false,
  showLocal: true,
  allowUserEdits: true,
  storageKey: 'docusaurus-world-clock',
  title: 'World Clock',
};

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', {timeZone});
    return true;
  } catch {
    return false;
  }
}

const ClockSchema = Joi.object<ClockConfig>({
  label: Joi.string().trim().min(1).required(),
  timeZone: Joi.string()
    .required()
    .custom((value: string, helpers) =>
      isValidTimeZone(value) ? value : helpers.error('any.invalid'),
    )
    .messages({'any.invalid': '"{{#value}}" is not a valid IANA time zone'}),
});

const OptionsSchema = Joi.object<PluginOptions>({
  id: Joi.string(),
  clocks: Joi.array().items(ClockSchema).default(DEFAULT_OPTIONS.clocks),
  hour12: Joi.boolean().default(DEFAULT_OPTIONS.hour12),
  showLocal: Joi.boolean().default(DEFAULT_OPTIONS.showLocal),
  allowUserEdits: Joi.boolean().default(DEFAULT_OPTIONS.allowUserEdits),
  storageKey: Joi.string().default(DEFAULT_OPTIONS.storageKey),
  title: Joi.string().default(DEFAULT_OPTIONS.title),
});

export function validateOptions({
  validate,
  options,
}: OptionValidationContext<Options | undefined, PluginOptions>): PluginOptions {
  return validate(OptionsSchema, options ?? {});
}
