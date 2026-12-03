import path from 'path';
import type {LoadContext, Plugin} from '@docusaurus/types';
import type {PluginOptions} from './options';

export const PLUGIN_NAME = 'docusaurus-plugin-world-clock';

export default function pluginWorldClock(
  _context: LoadContext,
  options: PluginOptions,
): Plugin<void> {
  return {
    name: PLUGIN_NAME,

    getThemePath() {
      return path.resolve(__dirname, './theme');
    },

    getTypeScriptThemePath() {
      return path.resolve(__dirname, '../src/theme');
    },

    async contentLoaded({actions}) {
      actions.setGlobalData(options);
    },
  };
}

export {validateOptions} from './options';
export type {ClockConfig, Options, PluginOptions} from './options';
