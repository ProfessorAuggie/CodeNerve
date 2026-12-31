"""Check the actual syllabus, checklist, lab and lesson question links on a local build."""
import json
import subprocess
import sys
from pathlib import Path
from shutil import which
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3000').rstrip('/')
if urlparse(BASE).hostname not in ('localhost', '127.0.0.1'):
    raise SystemExit('Use a local CodeNerve build for the syllabus checks.')
expect.set_options(timeout=12000)

# Read the same typed source as the offline validator. Match lists in order, so
# rendering a valid list beneath the wrong topic still fails the browser check.
catalog = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
      import { SUBJECTS, LPU_CHECKLIST_DATA, CSE202_PRACTICALS, CSE205_PRACTICALS } from './src/data/syllabus.ts';
      import { PROBLEMS } from './src/data/problems.ts';
      import { LESSONS } from './src/data/lessons.ts';
      console.log(JSON.stringify({
        SUBJECTS, LPU_CHECKLIST_DATA, CSE202_PRACTICALS, CSE205_PRACTICALS, PROBLEMS, LESSONS,
      }));
    """], cwd=Path(__file__).resolve().parent.parent))
problems = {p['id']: p for p in catalog['PROBLEMS']}


def check_groups(rows, heading, field, expected):
    expect(rows).to_have_count(len(expected))
    rendered = rows.evaluate_all("""(rows, heading) => rows.map(row => [
        row.querySelector(heading).textContent,
        [...row.querySelectorAll('.ac-practice button')].map(btn => btn.textContent),
    ])""", heading)
    for actual, entry in zip(rendered, expected):
        titles = [problems[key]['title'] for key in entry['problemIds']]
        assert titles and actual == [entry[field], titles], (entry[field], actual, titles)


def open_question(page, button, key):
    problem = problems[key]
    button.click()
    dialog = page.locator('.pc-dialog[open]')
    expect(dialog.locator('h2')).to_have_text(problem['title'])
    if problem['platform'] == 'codenerve':
        check = dialog.locator('.pc-check')
        expect(check.locator('pre').first).to_have_text(problem['selfCheck']['example'])
        check.locator('summary').click()
        expect(check.locator('details pre')).to_have_text(problem['selfCheck']['expected'])
    else:
        expect(dialog.locator('a.pc-primary')).to_have_attribute('href', problem['externalUrl'])
    assert dialog.evaluate('node => node.scrollWidth <= node.clientWidth + 1'), key
    page.keyboard.press('Escape')
    expect(dialog).to_have_count(0)


def course_checks(page, course):
    code = course['code']
    topics = [topic for unit in course['units'] for topic in unit['topics']]
    labs = catalog[code + '_PRACTICALS']
    checklist = [row for row in catalog['LPU_CHECKLIST_DATA'] if row['subjectCode'] == code]
    page.goto(BASE + '/syllabus?subject=' + course['id'])
    expect(page.locator('.ac-picker [aria-pressed=true] .ac-code')).to_have_text(code)
    page.get_by_role('button', name='Expand all').click()
    rows = page.locator('.ac-topic')
    check_groups(rows, 'h4', 'title', topics)
    target = 'p-cpp-binary-files-1' if code == 'CSE202' else 'p-lpu-hash-quadratic-1'
    row = next(i for i, t in enumerate(topics) if target in t['problemIds'])
    col = topics[row]['problemIds'].index(target)
    open_question(page, rows.nth(row).locator('.ac-practice button').nth(col), target)

    page.get_by_text('Practical labs', exact=True).click()
    rows = page.locator('.ac-resources ol li')
    check_groups(rows, 'strong', 'title', labs)
    lab = 5 if code == 'CSE202' else 7
    open_question(page, rows.nth(lab).locator('.ac-practice button').last, labs[lab]['problemIds'][-1])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), code

    page.get_by_role('button', name='Checklist (').click()
    rows = page.locator('.ac-checklist tbody tr')
    check_groups(rows, 'td:last-child strong', 'subtopic', checklist)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), code
    target = 'p-cpp-default-arguments-1' if code == 'CSE202' else 'p-dsa-floyd-warshall-1'
    item = next(t for t in checklist if target in t['problemIds'])
    unit = str(item['unitNumber'])
    page.select_option('[aria-label="Filter by unit"]', unit)
    page.get_by_role('searchbox', name='Search checklist').fill(problems[target]['title'])
    expect(rows).to_have_count(1)
    open_question(page, rows.locator('.ac-practice button').nth(item['problemIds'].index(target)), target)
    rows.locator('td:nth-child(2) button').click()
    expect(page.locator('#ac-unit-' + unit)).to_have_attribute('aria-expanded', 'true')
    print(f"{code} at {page.viewport_size['width']}px: {len(topics)} topics, {len(checklist)} subtopics and {len(labs)} labs passed.")


def run(browser, width):
    errors = []
    context = browser.new_context(viewport={'width': width, 'height': 850},
                                  reduced_motion='reduce', has_touch=width < 600)
    page = context.new_page()
    page.on('pageerror', lambda err: errors.append(str(err)))
    for course in catalog['SUBJECTS']:
        course_checks(page, course)
    for lesson in catalog['LESSONS']:
        page.goto(BASE + '/lesson/' + lesson['id'])
        expect(page.locator('.cm-lesson h1')).to_have_text(lesson['title'])
        buttons = page.locator('.cm-lesson .cm-problem-title')
        ids = lesson['relatedProblemIds']
        expect(buttons).to_have_count(len(ids))
        for i, key in enumerate(ids):
            expect(buttons.nth(i)).to_contain_text(problems[key]['title'])
        if lesson['id'] == 'lesson-dsa-graphs':
            open_question(page, buttons.last, ids[-1])
            page.get_by_role('link', name='View syllabus').click()
            expect(page.locator('#ac-unit-6')).to_have_attribute('aria-expanded', 'true')
            expect(page.locator('.ac-picker [aria-pressed=true] .ac-code')).to_have_text('CSE205')
    assert not errors, errors
    context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        for width in [1280, 320]:
            run(browser, width)
        browser.close()
        print('Lesson connections and return links passed.')
