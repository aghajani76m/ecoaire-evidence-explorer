"""Optional: pip install playwright; playwright install chromium; python test_ui.py"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"), args=["--disable-gpu"])
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("DEMO_URL", (root/"index.html").as_uri()))
    def choose(key, value):
        page.locator(f'[data-key="{key}"][data-value="{value}"]').click()
    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    base = page.url.split("#")[0]
    assert page.url == base
    choose("view",1)
    choose("group","AB")
    assert page.url == base+"#view=1&group=AB"
    choose("view",2)
    page.select_option("[data-map=site]","B")
    assert page.url == base+"#view=2&site=B"
    choose("view",0)
    assert page.url == base
    page.goto(base+"#view=0&group=ABC&field=All&node=all&site=all&query=")
    page.reload()
    assert page.url == base
    for width in [375,400,768,1024,1440,320]:
        page.set_viewport_size({"width":width,"height":920})
        for i in range(5):
            choose("view",i)
            fits()
            if width==1440 and i in (0,1) and os.getenv("CAPTURE"):
                page.evaluate("scrollTo(0,0)")
                page.screenshot(path=str(root/("preview.png" if i==0 else "compare.png")))
    page.set_viewport_size({"width":1280,"height":850})
    choose("view",0)
    assert page.locator(".chapter").count()==3
    for i in range(3):
        page.locator("[data-jump]").nth(i).click()
        assert page.locator(".chapter:visible").count()==3
    for i in range(4):
        for j in range(3):
            cell=page.locator(".matrix td").nth(i*3+j)
            code=f"B{2+i+4*j:02}"
            assert code in cell.inner_text()
            assert ["decrease","Declines","No clear trend"][j] in cell.inner_text()
            cell.locator("button").click()
            assert code in page.inner_text("#heading")
            page.keyboard.press("Escape")
    assert "18.9%" in page.locator(".matrix").inner_text()
    page.locator("[data-column-focus]").first.click()
    assert page.locator(".matrix td.focused").count()==4
    assert "7.6%" in page.locator("main").inner_text()
    assert page.locator(".scale").count()==3
    choose("view",1)
    for pair in ["AB","AC","BC","ABC"]:
        choose("group",pair)
        for f in ["H","O","C","E","Differences","All"]:
            choose("field",f)
            fits()
    choose("view",2)
    assert page.locator(".proof").count()==27
    page.locator(".node.study").nth(1).click()
    assert page.locator(".proof.lit").count()==15
    page.locator(".zoom button").nth(2).click()
    page.locator(".zoom button").nth(1).click()
    for k in page.evaluate("Object.keys(data.contrasts)"):
        page.select_option("[data-map=node]",k)
        assert page.locator(".leaf").count()
    page.click("#allpaths")
    assert page.locator(".proof").count()==27
    assert page.locator(".canvas path.active").count()==0
    page.select_option("[data-map=site]","B")
    page.select_option("[data-map=endpoint]","Relative growth rate (per day)")
    assert page.locator(".proof").count()==3
    page.locator(".proof[data-id=B13]").focus()
    page.keyboard.press("Enter")
    assert "B13" in page.inner_text("#heading")
    page.keyboard.press("Escape")
    assert page.evaluate("document.activeElement.dataset.id")=="B13"
    page.reload()
    assert page.locator(".proof.lit").get_attribute("data-id")=="B13"
    if os.getenv("CAPTURE"):
        page.locator(".network").screenshot(path=str(root/"network.png"))
    choose("view",1)
    choose("view",2)
    assert page.locator(".proof").count()==27
    assert page.locator("[data-map]").evaluate_all("els=>els.every(e=>e.selectedIndex===0)")
    assert page.locator(".map-filters :is(select,button)").evaluate_all(
        "els=>els.every(e=>e.offsetTop===els[0].offsetTop && e.offsetHeight===els[0].offsetHeight)")
    page.set_viewport_size({"width":375,"height":812})
    page.click("#allpaths")
    assert page.locator(".paths button:visible").count()==27
    fits()
    page.locator(".paths [data-id=C03]").click()
    page.keyboard.press("Escape")
    page.set_viewport_size({"width":1280,"height":850})
    choose("view",3)
    for k in "ABC":
        card=page.locator(f"[data-study={k}]")
        for choice in ["control","unsupported"]:
            card.locator(f"[data-check={choice}]").click()
            assert card.locator("mark").inner_text()
    assert page.locator(".claim mark").count()==3
    choose("view",4)
    assert page.locator(".leaf").count()==27
    for item in page.locator(".leaf").all():
        item.click()
        assert item.get_attribute("data-id") in page.locator("#heading").inner_text()
        page.keyboard.press("Escape")
        assert item.evaluate("el=>el===document.activeElement")
    page.locator("#search").fill("B13")
    assert page.locator(".leaf:visible").count()==1
    page.select_option("[data-column=assessment]","neutral")
    choose("filter","B")
    page.reload()
    assert page.inner_text("#count")=="1 result of 27"
    assert page.input_value("#search")=="B13"
    page.fill("#search","nonexistent")
    assert page.inner_text("#count")=="0 results of 27"
    page.locator("#reset").click()
    page.emulate_media(color_scheme="dark")
    def theme():
        return page.locator("html").get_attribute("data-theme")
    page.wait_for_selector('html[data-theme="dark"]')
    page.select_option("#theme","light")
    page.reload()
    assert theme()=="light"
    page.select_option("#theme","dark")
    page.emulate_media(color_scheme="light")
    page.reload()
    assert theme()=="dark"
    for width in [375,1440]:
        page.set_viewport_size({"width":width,"height":920})
        for v in range(5):
            choose("view",v)
            fits()
            if v==0 and width==1440 and os.getenv("DARK_PREVIEW"):
                page.evaluate("scrollTo(0,0)")
                page.screenshot(path=os.getenv("DARK_PREVIEW"))
    assert page.locator(".leaf:visible").count()==27
    page.fill("#search","B13")
    page.select_option("#theme","system")
    assert theme()=="light"
    assert page.inner_text("#count")=="1 result of 27"
    print(browser.version)
    for status in ["supports","neutral","contradicts","untested","unreported","unknown"]:
        assert page.evaluate("s=>verdict(s).startsWith('Supports')",status)==(status=="supports")
    assert not errors,errors
    browser.close()
    print("PASS: layouts, navigation, 12 models, 27 dialogs, keyboard return, claims, filters, status fallback")
