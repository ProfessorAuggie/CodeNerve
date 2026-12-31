"""Exercise every topic drawer and path group against the local production build."""
import json
import subprocess
import sys
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3000').rstrip('/')
if urlsplit(BASE).hostname not in ('localhost', '127.0.0.1'):
    raise SystemExit('Use a local CodeNerve build.')
expect.set_options(timeout=12000)

catalog = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
  import { registerHooks } from 'node:module';
  registerHooks({ resolve(key, context, next) {
    return next(key.startsWith('.') && !key.endsWith('.ts') ? key + '.ts' : key, context);
  }});
  const { GRAPH_NODES, CSE202_NODES, CSE205_NODES } = await import('./src/data/graphNodes.ts');
  const { LEARNING_PATHS } = await import('./src/data/learningPaths.ts');
  const { PROBLEMS } = await import('./src/data/problems.ts');
  console.log(JSON.stringify({
    charts: {flowchart: GRAPH_NODES, cse202: CSE202_NODES, cse205: CSE205_NODES},
    paths: LEARNING_PATHS, problems: Object.fromEntries(PROBLEMS.map(p => [p.id, p])),
  }));
"""], cwd=Path(__file__).resolve().parent.parent))


def check_questions(container, ids, label):
    titles = container.locator('.cm-problem-title')
    expect(titles).to_have_count(len(ids))
    text = titles.evaluate_all('els=>els.map(e=>e.firstChild.textContent.trim())')
    expected = [catalog['problems'][key] for key in ids]
    assert text == [p['title'].strip() for p in expected], label
    links = container.locator('.cm-solve').evaluate_all('els=>els.map(e=>e.getAttribute("href"))')
    assert links == [None if p.get('selfCheck') else p['externalUrl'] for p in expected], label


def chart(page, route, nodes):
    page.goto(BASE + '/roadmap/' + route)
    expect(page.locator('.cm-node')).to_have_count(len(nodes))
    expect(page.locator('.cm-zoom button').nth(1)).not_to_have_text('100%')
    for node in nodes:
        page.locator('[aria-label="Open topic"]').select_option(node['id'])
        dialog = page.locator('.cm-drawer')
        expect(dialog).to_be_visible()
        check_questions(dialog, node['problemIds'], node['id'])
        assert dialog.evaluate('d=>d.scrollWidth <= d.clientWidth+1'), node['id']
        if 'practiceGroups' in node:
            labels = dialog.locator('.cm-practice-group h4')
            assert labels.all_text_contents() == list(node['practiceGroups'])
            last = list(node['practiceGroups'])[-1]
            dialog.locator('[aria-label="Search problems"]').fill(last)
            expect(dialog.locator('.cm-problem-title')).to_have_count(len(node['practiceGroups'][last]))
            dialog.get_by_text('Clear filters').click()
        if node['id'] in ('arrays-hashing', 'heap-priority-queue', 'cse202-templates', 'cse202-files'):
            dialog.locator('button.cm-solve').first.click()
            expect(page.locator('.pc-dialog .pc-check')).to_be_visible()
            page.keyboard.press('Escape')
            expect(dialog).to_be_visible()
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
    print(f'Checked all {len(nodes)} topic drawers for {route}.')


def study_path(page, path):
    page.goto(BASE + '/roadmap/' + path['id'])
    page.get_by_text('Expand all', exact=True).click()
    groups = page.locator('.cm-list>section')
    expect(groups).to_have_count(len(path['groups']))
    for index, group in enumerate(path['groups']):
        ids = [item['referenceId'] for item in group['items'] if item['type'] == 'problem']
        check_questions(groups.nth(index), ids, group['id'])
    print(f"Checked all {len(path['groups'])} groups for {path['id']}.")


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page(reduced_motion='reduce', viewport={'width': 365, 'height': 745})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route, nodes in catalog['charts'].items():
            chart(page, route, nodes)
        for path in catalog['paths']:
            study_path(page, path)
        assert not errors, errors
        browser.close()
