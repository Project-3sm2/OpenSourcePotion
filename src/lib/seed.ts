import { newBlock, newPage, type PageDoc } from './types';

/** Original seed content for a fresh install — used by the server store on
 *  first run and by the frontend only as an offline fallback. */
export function seedPages(): PageDoc[] {
  const welcome = newPage('Welcome');
  welcome.blocks = [
    newBlock('h1', 'Welcome to Portion'),
    newBlock('paragraph', 'Portion is a small, original block editor inspired by the public findings from reverse-engineering notion.com with REA — it is not Notion source code.'),
    newBlock('paragraph', "Type '/' at the start of an empty line to change a block's type, press Enter for a new block, and Backspace on an empty block to delete it."),
    newBlock('h2', 'Try these blocks'),
    newBlock('bullet', 'Bulleted list item'),
    newBlock('numbered', 'Numbered list item'),
    newBlock('todo', 'A to-do you can tick off'),
    newBlock('quote', 'A quote block for things worth remembering.'),
    newBlock('divider', ''),
    newBlock('paragraph', 'Pages are saved through the built-in API and kept in a JSON file on the server. If the API is unreachable, the editor falls back to localStorage.'),
  ];

  const gettingStarted = newPage('Getting started');
  gettingStarted.blocks = [
    newBlock('h1', 'Getting started'),
    newBlock('todo', 'Create a new page from the sidebar'),
    newBlock('todo', 'Write a few blocks, then reload — they should still be here'),
    newBlock('todo', 'Try the search box to find a page by title'),
    newBlock('paragraph', 'Everything is stored via /api/pages — see the README for the endpoint list.'),
  ];

  return [welcome, gettingStarted];
}
