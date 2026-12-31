"""Public route smoke checks and offline-only simulations for the student workflow."""
import sys
from shutil import which
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE = (sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000').rstrip('/')
expect.set_options(timeout=12000)


def browser_checks(browser):
    errors = []
    context = browser.new_context(viewport=dict(width=1400, height=900), color_scheme='light', reduced_motion='reduce')
    p = context.new_page()
    p.on('pageerror', lambda exc: errors.append(str(exc)))
    p.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    p.on('response', lambda res: errors.append(str(res.status) + ' ' + res.url) if res.status>=400 else None)
    locate = p.locator
    p.goto(BASE+'/')
    expect(locate('.cn-topics a')).to_have_count(12)
    expect(locate('.cn-brand small')).to_have_text('By Vaibhav Kushwaha')
    expect(locate('.cn-search [role=status]')).to_contain_text('12 < 28')
    p.click('[aria-label="Next step"]')
    expect(locate('.cn-search [role=status]')).to_contain_text('Found at index 5')
    p.select_option('[aria-label="Search target"]','34')
    p.click('[aria-label="Play"]')
    expect(locate('.cn-search [role=status]')).to_contain_text('Found at index 6')
    p.click('[aria-label="Restart search"]')
    expect(locate('.cn-search [role=status]')).to_contain_text('Step 1 of 3')
    p.click('.cn-tabs button:last-child')
    p.click('[aria-label="Next code step"]')
    expect(locate('.cn-explanation')).to_contain_text('Step 2')
    p.click('[aria-label="List view"]')
    expect(locate('.cn-list')).to_be_visible()
    p.click('[aria-label="Grid view"]')
    p.click('[aria-label="Toggle theme"]')
    p.reload()
    expect(locate('html')).to_have_class('dark')
    p.click('a[href="/problems?topic=arrays&track=global"]')
    expect(locate('select[aria-label=Topic]')).to_have_value('arrays')
    expect(locate('.pc-meta')).to_contain_text('85 problems')
    locate('.pc-problem').first.click()
    expect(locate('dialog.pc-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    locate('.pc-save button').first.click()
    expect(locate('.account-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    p.get_by_text('Clear filters',exact=True).click()
    expect(locate('.pc-meta')).to_contain_text('331 problems')
    p.click('[aria-label="Next page"]')
    expect(locate('.pc-table')).to_have_attribute('aria-label','Problems, page 2 of 14')
    locate('input[type=search]').fill('binary search')
    expect(locate('.pc-problem').first).to_be_visible()
    p.goto(BASE+'/problems?track=global&topic=quickselect')
    expect(locate('.pc-meta')).to_contain_text('2 problems')
    locate('.pc-problem').first.click()
    locate('.pc-tags a[href*="topic=divide-and-conquer"]').click()
    expect(locate('.pc-dialog')).to_have_count(0)
    expect(locate('select[aria-label=Topic]')).to_have_value('divide-and-conquer')
    p.goto(BASE+'/problems?problem=p-cpp-io-1')
    expect(locate('.pc-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    print('Home, binary search, C++ walkthroughs, topic and problem links, pagination and guest prompts passed.')
    p.goto(BASE+'/roadmap')
    p.click('.cm-views a[href="/roadmap/plans"]')
    expect(locate('.tl-overview h2')).to_have_text('3 Months')
    for key,total in [('15d',39),('1m',44),('3m',90),('6m',107),('1y',135)]:
        p.click(f'.tl-plans a[href$="={key}"]')
        expect(locate('.tl-progress strong')).to_have_text(f'0 of {total} solved')
        p.click('.tl-heading button')
        expect(locate('.tl-phase [aria-expanded=false]')).to_have_count(0)
        links = locate('.tl-topic li a').evaluate_all('els=>els.map(e=>e.href)')
        assert len(set(links)) == total
        assert all('/problems?problem=' in link for link in links)
    expect(locate('.tl-phase').last.locator('li')).to_have_count(0)
    expect(locate('.tl-topic h4 a[href*="algonerve.vercel.app"]')).to_have_count(5)
    p.set_viewport_size(dict(width=320,height=780))
    p.wait_for_function('document.documentElement.scrollWidth <= innerWidth+1', timeout=3000)
    locate('.tl-topic input').first.click()
    expect(locate('.account-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    expect(locate('.tl-topic input').first).not_to_be_checked()
    p.set_viewport_size(dict(width=1400,height=900))
    p.click('.tl-back')
    locate('.cm-node').first.click()
    expect(locate('dialog[open]').first).to_be_visible()
    p.keyboard.press('Escape')
    p.select_option('[aria-label="Study track"]','lpu')
    expect(locate('main h1')).to_have_text('LPU study portal')
    p.click('.cn-nav a[href="/problems"]')
    expect(locate('.pc-meta')).to_contain_text('301 problems')
    p.goto(BASE+'/syllabus?subject=cse205&unit=3')
    expect(locate('#ac-unit-3')).to_have_attribute('aria-expanded','true')
    p.goto(BASE+'/dashboard')
    expect(locate('.pc-week li')).to_have_count(7)
    p.set_viewport_size(dict(width=360,height=780))
    p.click('[aria-label="Open menu"]')
    expect(locate('.cn-nav')).to_be_visible()
    p.keyboard.press('Escape')
    expect(locate('[aria-label="Open menu"]')).to_be_focused()
    p.click('[aria-label="Open menu"]')
    p.click('.cn-nav a[href="/"]')
    expect(locate('.cn-topics a')).to_have_count(12)
    for width in [320,375,768,1024,1101,1280]:
        p.set_viewport_size(dict(width=width,height=840))
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),width
    assert not errors, errors[:6]
    print('Roadmaps, track selection, syllabus links, dashboard and mobile layout passed.')
    context.close()


def simulated_account(browser):
    # Never make real account calls. Keep this test restricted to local preview builds.
    if urlparse(BASE).hostname not in ('127.0.0.1','localhost'):
        return
    ctx = browser.new_context(reduced_motion='reduce')
    student = dict(_id='test-student',name='Sample Learner',role='student',email='test@example.invalid',
                   registrationNumber='demo001',approvalStatus='approved',track='global')
    accepted = False

    def mock(route):
        if accepted and route.request.url.endswith(('/auth/login','/auth/me')):
            return route.fulfill(json=dict(success=True,user=student,token='test-session'))
        return route.fulfill(status=503,json=dict(success=False,message='Sign-in is unavailable.'))

    ctx.route('**/api/**',mock)
    p = ctx.new_page()
    p.goto(BASE+'/login')
    p.fill('input[name=identifier]',student['email'])
    p.fill('input[name=password]','example-only')
    p.click('form [type=submit]')
    expect(p.locator('form [role=alert]')).to_contain_text('unavailable')
    expect(p.locator('.cn-signin')).to_be_visible()
    accepted = True
    p.click('form [type=submit]')
    expect(p.locator('.pc-profile h2')).to_have_text(student['name'])
    p.goto(BASE+'/roadmap/plans?plan=1y')
    expect(p.locator('.cn-logout')).to_be_attached()
    p.click('.tl-heading button')
    graphs = p.locator('.tl-phase').nth(6)
    graphs.locator('input').first.check()
    expect(p.locator('.tl-phase').nth(7).locator('input').first).to_be_checked()
    expect(p.locator('.tl-progress strong')).to_have_text('1 of 135 solved')
    graphs.locator('li a').first.click()
    expect(p.locator('.pc-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    p.click('.cn-nav a[href="/dashboard"]')
    expect(p.locator('.pc-ring span')).to_have_text('1 / 331')
    p.click('.cn-nav a[href="/roadmap/plans"]')
    expect(p.locator('.tl-progress strong')).to_have_text('1 of 90 solved')
    p.reload()
    expect(p.locator('.tl-progress strong')).to_have_text('1 of 90 solved')
    p.click('.tl-heading button')
    p.locator('.tl-topic input:checked').uncheck()
    expect(p.locator('.tl-progress strong')).to_have_text('0 of 90 solved')
    print('Timeline progress, repeated graphs, problem links and dashboard sync passed.')
    p.click('.cn-nav a[href="/problems"]')
    p.locator('.pc-status button').first.click()
    p.locator('.pc-save button').first.click()
    p.locator('.pc-problem').first.click()
    p.fill('.pc-dialog textarea','Review the empty case.')
    p.get_by_text('Save notes', exact=True).click()
    p.keyboard.press('Escape')
    p.reload()
    expect(p.locator('.pc-status button').first).to_have_attribute('data-status','SOLVED')
    expect(p.locator('.pc-save button').first).to_have_attribute('aria-pressed','true')
    p.locator('.pc-problem').first.click()
    expect(p.locator('.pc-dialog textarea')).to_have_value('Review the empty case.')
    p.keyboard.press('Escape')
    p.click('.cn-nav a[href="/dashboard"]')
    expect(p.locator('.pc-ring span')).to_have_text('1 / 331')
    p.get_by_text('Reset progress',exact=True).click()
    p.get_by_text('Cancel',exact=True).click()
    expect(p.locator('.pc-ring span')).to_have_text('1 / 331')
    p.get_by_text('Reset progress',exact=True).click()
    p.get_by_text('Confirm reset',exact=True).click()
    expect(p.locator('.pc-ring span')).to_have_text('0 / 331')
    p.click('.cn-logout')
    expect(p.locator('.cn-signin')).to_be_visible()
    print('Simulated sign-in failure, success, notes, bookmarks, saved progress, reset and sign-out passed.')
    ctx.close()


def simulated_faculty(browser):
    if urlparse(BASE).hostname not in ('127.0.0.1', 'localhost'):
        return
    tests = {}
    errors = []
    service = {'roster': False, 'write': False}
    faculty = dict(id='test-faculty', name='Test faculty', role='admin')

    def mock(route):
        req = route.request
        path = urlparse(req.url).path
        if path == '/api/auth/admin':
            return route.fulfill(json=dict(success=True, admin=faculty, token='test-faculty-session'))
        if req.headers.get('authorization') == 'Bearer test-faculty-session':
            if path == '/api/auth/me':
                return route.fulfill(json=dict(success=True, admin=faculty))
            if path == '/api/students' and service['roster']:
                return route.fulfill(json=dict(success=True, students=[]))
            if path == '/api/faculty/tests':
                if req.method == 'GET':
                    return route.fulfill(json=dict(success=True, tests=list(tests.values())))
                if req.method == 'POST' and service['write']:
                    test = req.post_data_json
                    tests[test['id']] = test
                    return route.fulfill(json=dict(success=True))
                if req.method == 'DELETE':
                    tests.pop(urlparse(req.url).query.split('=')[1])
                    return route.fulfill(json=dict(success=True))
        return route.fulfill(status=503, json=dict(success=False, message='Offline in test'))

    def sign_in(width):
        ctx = browser.new_context(viewport=dict(width=width, height=850), reduced_motion='reduce')
        ctx.route('**/api/**', mock)
        p = ctx.new_page()
        p.on('pageerror', lambda exc: errors.append(str(exc)))
        p.goto(BASE+'/admin')
        expect(p.locator('a[href*="account=independent"]')).to_be_visible()
        p.fill('#faculty-passcode', 'test-only')
        p.click('form [type=submit]')
        expect(p.get_by_text('Assign & Manage Tests')).to_be_visible()
        return p

    p = sign_in(1200)
    expect(p.get_by_text('The student roster is unavailable', exact=False)).to_be_visible()
    service['roster'] = True
    p.get_by_role('button', name='Refresh roster').click()
    expect(p.get_by_text('The student roster is unavailable', exact=False)).to_have_count(0)
    p.get_by_text('Assign & Manage Tests').click()
    p.fill('#assignment-testTitle', 'Only a test')
    p.fill('#assignment-dueDate', '2033-04-21')
    p.locator('form button[aria-pressed]').first.click()
    p.get_by_role('button', name='Save test for').click()
    expect(p.get_by_text('On this device', exact=True)).to_be_visible()
    assert not tests
    service['write'] = True
    p.get_by_role('button', name='Save to server').click()
    expect(p.get_by_text('Saved to server', exact=True)).to_be_visible()
    assert len(tests) == 1
    p.context.close()

    p = sign_in(360)
    p.get_by_text('Assign & Manage Tests').click()
    expect(p.get_by_text('Only a test', exact=True)).to_be_visible()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.on('dialog', lambda dialog: dialog.accept())
    p.get_by_role('button', name='Delete Only a test').click()
    expect(p.get_by_text('No saved tests yet.')).to_be_visible()
    assert not tests and not errors, errors
    p.context.close()
    print('Faculty roster recovery, failed save, retry, new-device restore and deletion passed.')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        browser_checks(browser)
        simulated_account(browser)
        simulated_faculty(browser)
        browser.close()
