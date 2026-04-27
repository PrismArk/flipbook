/**
 * @generated-by AI: edenxpzhang
 * @generated-date 2026-04-27
 *
 * 聚合注册所有自定义区块到 GrapesJS editor 实例。
 */
import type { Editor } from 'grapesjs';
import registerHero from './hero';
import registerCard from './card';
import registerFooter from './footer';
import registerSection from './section';

export function registerAllBlocks(editor: Editor) {
  registerHero(editor);
  registerCard(editor);
  registerFooter(editor);
  registerSection(editor);
}
