/// <reference types="@docusaurus/module-type-aliases" />
/// <reference types="@docusaurus/theme-classic" />

declare module 'docusaurus-plugin-world-clock' {
  import type {LoadContext, Plugin} from '@docusaurus/types';

  export type ClockConfig = {label: string; timeZone: string};

  export type PluginOptions = {
    id: string;
    clocks: ClockConfig[];
    hour12: boolean;
    showLocal: boolean;
    allowUserEdits: boolean;
    storageKey: string;
    title: string;
  };

  export type Options = Partial<PluginOptions>;

  export default function pluginWorldClock(
    context: LoadContext,
    options: PluginOptions,
  ): Plugin<void>;
}

declare module '@theme/WorldClock' {
  import type {ReactNode} from 'react';

  export interface Props {
    readonly mobile?: boolean;
    readonly position?: 'left' | 'right';
    readonly pluginId?: string;
    readonly className?: string;
  }

  export default function WorldClock(props: Props): ReactNode;
}

declare module '@theme-init/NavbarItem/ComponentTypes' {
  import type {ComponentTypesObject} from '@theme/NavbarItem/ComponentTypes';

  const ComponentTypes: ComponentTypesObject;
  export default ComponentTypes;
}

declare module '*.module.css' {
  const classes: {readonly [key: string]: string};
  export default classes;
}
