"""Build web/landing.html and web/landing-en.html from web/landing.src.html.

Edit landing.src.html (Chinese copy), add any new strings to EN below, then run:
    python web/build_landing.py
The Nunito Latin subset is embedded so each page stays a single file.
"""
import base64
import os
import re
import sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(root + '/web/landing.src.html', encoding='utf8').read()
font = base64.b64encode(open(root + '/web/fonts/nunito-latin.woff2', 'rb').read()).decode()
open(root + '/web/landing.html', 'w', encoding='utf8', newline='\n').write(src.replace('__NUNITO__', font))

EN = [
 ('<html lang="zh-Hant">', '<html lang="en">'),
 ('<title>行程管家 — 說一句話，AI 就把行程排好</title>', '<title>Schedule Butler — Say one sentence, AI plans it</title>'),
 ('content="行程管家用 AI 讀懂你打的中文句子：時間、地點、對象一次拆解；缺什麼會問你，地點有好幾個會讓你選，不會亂猜。"',
  'content="Schedule Butler reads the sentence you type: time, place and people in one go. It asks when something is missing and lets you pick when a place is ambiguous. It never guesses."'),
 ('aria-label="行程管家 回到頂端"', 'aria-label="Schedule Butler, back to top"'),
 ('      行程管家\n    </a>', '      Schedule Butler\n    </a>'),
 ('aria-label="主要"', 'aria-label="Main"'),
 ('<a href="#day">怎麼運作</a>', '<a href="#day">How it works</a>'),
 ('<a href="#hood">背後的技術</a>', '<a href="#hood">Under the hood</a>'),
 ('<a href="#faq">常見問題</a>', '<a href="#faq">FAQ</a>'),
 ('<a href="landing-en.html" lang="en" hreflang="en">EN</a>', '<a href="landing.html" lang="zh-Hant" hreflang="zh-Hant">中文</a>'),
 ('subject=行程管家%20早期體驗申請">申請早期體驗</a>', 'subject=Schedule%20Butler%20early%20access">Get early access</a>'),
 ('<h1>說一句話，<br>今天就排好了。</h1>', '<h1>Say one sentence.<br>Your day is planned.</h1>'),
 ('<p>看一個普通的星期三：早上在捷運上隨口一句，晚上準時坐進餐廳。中間要問的、要選的、要提醒的，行程管家幫你顧。</p>',
  '<p>One ordinary Wednesday: a sentence typed on the morning train, a seat at dinner on time. Schedule Butler handles everything in between.</p>'),
 ('subject=行程管家%20早期體驗申請">申請早期體驗\n', 'subject=Schedule%20Butler%20early%20access">Get early access\n'),
 ('看這一天怎麼過 ↓', 'Walk through the day ↓'),
 ('aria-label="一天的行程管家"', 'aria-label="A day with Schedule Butler"'),
 ('<small>你在捷運上</small>', '<small>On the train</small>'),
 ('「<span class="tag t">今天晚上七點</span>，<span class="tag p">鼎泰豐信義店</span>，<span class="tag w">跟小華</span>」',
  '“<span class="tag t">Tonight at 7</span>, <span class="tag p">Din Tai Fung Xinyi</span>, <span class="tag w">with Hua</span>”'),
 ('<b>時間、地點、對象一次講完。</b>不用填表單、不用記語法，照平常講話的方式打，或直接用說的。',
  '<b>Time, place and people in one go.</b> No forms, no syntax to learn. Type it the way you would say it, or just say it.'),
 ('<small>行程管家問</small>', '<small>Butler asks</small>'),
 ('附近有好幾間鼎泰豐，你說的是哪一間？', 'There are several Din Tai Fung branches nearby. Which one did you mean?'),
 ('鼎泰豐 信義店</b><small>台北市大安區信義路二段 194 號</small>', 'Din Tai Fung Xinyi</b><small>No. 194, Sec. 2, Xinyi Rd., Da’an Dist., Taipei</small>'),
 ('你選了這間</span>', 'Your pick</span>'),
 ('鼎泰豐 101 店</b><small>台北市信義區市府路 45 號 B1</small>', 'Din Tai Fung Taipei 101</b><small>B1, No. 45, Shifu Rd., Xinyi Dist., Taipei</small>'),
 ('鼎泰豐 A4 店</b><small>台北市信義區松壽路 9 號 B2</small>', 'Din Tai Fung A4</b><small>B2, No. 9, Songshou Rd., Xinyi Dist., Taipei</small>'),
 ('<b>找到好幾個，就列出來讓你選。</b>真的找不到才請你補地址，不會亂猜一個就送出。地點會先後比對 HERE、OpenStreetMap、Google Places 三層，再用座標核對地址，避免抓錯縣市。',
  '<b>Several matches? It lists them and lets you choose.</b> It only asks for an address when nothing is found, and never sends off a guess. Places are checked against HERE, OpenStreetMap and Google Places in turn, then coordinates are matched to the address so it never lands in the wrong city.'),
 ('<small>排好了</small>', '<small>Scheduled</small>'),
 ('<span class="t">今天 19:00 – 21:00</span>', '<span class="t">Today 19:00 – 21:00</span>'),
 ('<span class="n">跟小華吃鼎泰豐</span>', '<span class="n">Dinner with Hua at Din Tai Fung</span>'),
 ('<span class="l">鼎泰豐 信義店</span>', '<span class="l">Din Tai Fung Xinyi</span>'),
 ('小華 · 待回覆', 'Hua · Awaiting reply'),
 ('<b>確認就寫進行程。</b>小華在你的聯絡人裡，所以也會同時收到邀請。', '<b>Confirm, and it’s on your schedule.</b> Hua is in your contacts, so the invitation goes out at the same time.'),
 ('<small>小華回覆</small>', '<small>Hua replies</small>'),
 ('<small>提醒</small>', '<small>Reminders</small>'),
 ('<small>到了</small>', '<small>Arrived</small>'),
 ('小華 · 出席', 'Hua · Attending'),
 ('<b>誰要來，一眼看懂。</b>每位受邀的人只有三種狀態：待回覆、出席、不出席，回覆後自動同步回你的行程。',
  '<b>See who’s coming at a glance.</b> Every invitee has one of three states (awaiting reply, attending, not attending), and replies sync back to your schedule.'),
 ('<b>一小時後：跟小華吃鼎泰豐</b><small>推播通知 · 鼎泰豐 信義店</small>', '<b>In one hour: dinner with Hua</b><small>Push notification · Din Tai Fung Xinyi</small>'),
 ('<b>行程提醒：今天 19:00 跟小華吃鼎泰豐</b><small>Email 提醒</small>', '<b>Reminder: dinner with Hua today at 19:00</b><small>Email reminder</small>'),
 ('<b>不用自己記時間。</b>開始前會自動推播加 Email 提醒，換手機登入也收得到。', '<b>No need to remember the time.</b> A push notification and an email arrive before it starts, even after you switch phones.'),
 ('<b style="font-size:20px">鼎泰豐 信義店</b><br><span style="color:var(--soft);font-size:15px">從行程直接開導航</span>',
  '<b style="font-size:20px">Din Tai Fung Xinyi</b><br><span style="color:var(--soft);font-size:15px">Navigate straight from the schedule</span>'),
 ('<span class="pill ok">已到達</span>', '<span class="pill ok">Arrived</span>'),
 ('<b>準時坐下來。</b>從早上那一句話到現在，你只做了兩件事：說一句、選一間。', '<b>Seated on time.</b> Since that sentence this morning you did two things: said it, and picked a branch.'),
 ('以上為示意畫面；人名與行程為範例。', 'Illustrative screens; names and plans are examples.'),
 ('<h2>不是花招，<br>是真的扛得住。</h2>', '<h2>Not a gimmick.<br>Built to hold up.</h2>'),
 ('<p class="body">對話背後有 <b>6 組 AI 模型</b>輪流待命：一組逾時或壞掉，下一組立刻接手重試，所以不會聊到一半卡住。地點走三層比對、出席只有三種狀態，上面那一天裡你都已經看過了。</p>',
  '<p class="body">Behind every conversation, <b>6 AI models</b> stand by in turn: if one times out or fails, the next retries at once, so a chat never stalls halfway. The three-layer place check and the three attendance states you’ve already seen in the day above.</p>'),
 ('<h2>你可能會想問</h2>', '<h2>You might be wondering</h2>'),
 ('我的行程資料存在哪裡？', 'Where is my schedule data stored?'),
 ('存放在自己架設的 PostgreSQL 資料庫。解析時，最近幾句對話會送到外部的 AI 語言模型服務處理；完整的行程資料庫不會整份傳出去。',
  'In our own self-hosted PostgreSQL database. When parsing, your last few chat messages are sent to an external AI language-model service; your full schedule database is never sent out.'),
 ('支援哪些平台？', 'Which platforms are supported?'),
 ('用 Flutter 打包，iOS、Android、macOS 可以跑同一套程式碼。', 'It’s built with Flutter, so iOS, Android and macOS run the same code.'),
 ('沒有網路可以用嗎？', 'Does it work offline?'),
 ('行程建立與地點解析都需要呼叫後端與地圖服務，離線模式目前還沒支援。', 'Creating plans and resolving places both need the backend and map services, so offline mode isn’t supported yet.'),
 ('可以邀請別人一起參加行程嗎？', 'Can I invite other people?'),
 ('可以。把對方加入聯絡人後系統會送出邀請，對方能回覆出席或不出席，狀態會同步回你的行程列表。',
  'Yes. Add them as a contact and an invitation goes out; they can reply attending or not attending, and the status syncs back to your list.'),
 ('只能用中文嗎？', 'Is it Chinese only?'),
 ('AI 解析目前針對中文語境調校最多，介面則同時支援中文與英文。', 'The AI is tuned most for Chinese sentences today; the interface is available in both Chinese and English.'),
 ('<h2>想比我們自己<br>還早知道<br class="narrow">上線時間？</h2>', '<h2>Want to know the launch date<br>before we do?</h2>'),
 ('<p>目前還在密集測試中。想搶先體驗，或聊聊你的使用情境，直接寫信給開發團隊。</p>', '<p>We’re deep in testing. To try it early, or to tell us how you’d use it, write to the team directly.</p>'),
 ('subject=行程管家%20早期體驗申請">寫信申請早期體驗', 'subject=Schedule%20Butler%20early%20access">Email us for early access'),
 ('<span>© 2026 行程管家 Schedule Butler</span>', '<span>© 2026 Schedule Butler 行程管家</span>'),
 ('<a href="landing-en.html" lang="en" hreflang="en">English version</a>', '<a href="landing.html" lang="zh-Hant" hreflang="zh-Hant">中文版</a>'),
]
en = src
for a, b in EN:
    if a not in en:
        sys.exit('MISSING: ' + a[:60])
    en = en.replace(a, b)
# Untranslated Chinese in text nodes or attribute values fails the build
cjk = r'[^<>"]*[一-鿿][^<>"]*'
allowed = ('中文', '中文版', '© 2026 Schedule Butler 行程管家')
left = [t for t in re.findall(r'>(' + cjk + r')<', en) + re.findall(r'="(' + cjk + r')"', en) if t.strip() not in allowed]
if left:
    sys.exit('UNTRANSLATED: ' + repr(left))
open(root + '/web/landing-en.html', 'w', encoding='utf8', newline='\n').write(en.replace('__NUNITO__', font))
