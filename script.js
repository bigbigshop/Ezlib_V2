// --- Lang + version switchers ---
function isEnglishDocs() {
    const langAttr = document.documentElement.getAttribute('data-lang');
    if (langAttr === 'en') return true;
    if (langAttr === 'zh') return false;
    return /en\.html$/i.test(window.location.pathname);
}

function docsPageForLang(lang) {
    const path = window.location.pathname || '';
    const onApi = /api(-en)?\.html$/i.test(path);
    if (onApi) return lang === 'en' ? '/api-en.html' : '/api.html';
    return lang === 'en' ? '/en.html' : '/';
}

function normalizeDocsVersion(v) {
    if (v === '2.0.2' || v === 'stable' || !v) return 'stable';
    if (v === 'beta' || v === '2.3.0') return 'beta';
    if (v === '2.3.1') return '2.3.1';
    if (v === '2.0.0' || v === '2.0.1') return v;
    return 'stable';
}

function buildDocsUrl(lang, version, hash) {
    const url = new URL(docsPageForLang(lang), window.location.origin);
    const v = normalizeDocsVersion(version);
    if (v !== 'stable') url.searchParams.set('v', v);
    url.hash = hash || '';
    return url.pathname + url.search + url.hash;
}

(function initDocsControls() {
    const verSelect = document.getElementById('docs-version');
    const langSelect = document.getElementById('docs-lang');

    function applyDocsVersion(v, pushUrl) {
        v = normalizeDocsVersion(v);
        document.documentElement.setAttribute('data-docs-version', v);
        if (verSelect) verSelect.value = v;
        const mobileTitle = document.querySelector('.mobile-header .header-text');
        const isApi = /api(-en)?\.html$/i.test(window.location.pathname || '');
        const base = isEnglishDocs()
            ? (isApi ? 'EzLib API · ' : 'EzLib Docs · ')
            : (isApi ? 'EzLib API · ' : 'EzLib說明書 · ');
        if (mobileTitle) mobileTitle.textContent = (isApi ? 'EzLib API · ' : 'EzLib · ') + v;
        document.title = base + v;

        if (pushUrl) {
            const url = new URL(window.location.href);
            if (v === 'stable') url.searchParams.delete('v');
            else url.searchParams.set('v', v);
            history.replaceState(null, '', url.pathname + url.search + url.hash);
        }

        const hash = window.location.hash.replace(/^#/, '');
        if (hash) {
            const target = document.getElementById(hash);
            if (target) {
                const hidden = target.closest('.only-v200, .only-v201, .only-v202, .only-beta, .only-v231, .hide-on-beta, .since-v201');
                if (hidden && getComputedStyle(hidden).display === 'none') {
                    const intro = document.getElementById('intro');
                    const area = document.getElementById('scroll-area');
                    if (intro && area) {
                        area.scrollTo({ top: Math.max(0, intro.offsetTop - 40), behavior: 'smooth' });
                    }
                }
            }
        }
    }

    const params = new URLSearchParams(window.location.search);
    const initialVer = normalizeDocsVersion(params.get('v'));
    applyDocsVersion(initialVer, false);

    if (verSelect) {
        verSelect.addEventListener('change', function () {
            applyDocsVersion(verSelect.value, true);
        });
    }

    if (langSelect) {
        langSelect.value = isEnglishDocs() ? 'en' : 'zh';
        langSelect.addEventListener('change', function () {
            const nextLang = langSelect.value === 'en' ? 'en' : 'zh';
            if ((nextLang === 'en') === isEnglishDocs()) return;
            const ver = (verSelect && verSelect.value) || initialVer;
            window.location.href = buildDocsUrl(nextLang, ver, window.location.hash);
        });
    }
})();

// --- Theme Toggle Logic ---
const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn, .mobile-theme-btn');

function updateThemeIcon(isDark) {
    themeToggleBtns.forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
    });
}

function applyTheme(isDark) {
    if (isDark) {
        document.documentElement.classList.remove('light-mode');
    } else {
        document.documentElement.classList.add('light-mode');
    }
    updateThemeIcon(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Initialize theme from localStorage
const savedTheme = localStorage.getItem('theme') || 'dark';
applyTheme(savedTheme === 'dark');

// Add click handlers to all theme toggle buttons
themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        const currentTheme = localStorage.getItem('theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme === 'dark');
    });
});

// --- Navigation and Scroll Logic ---
const navLinks = document.querySelectorAll('.nav-link');
const scrollArea = document.getElementById('scroll-area');
const sections = document.querySelectorAll('section, h2[id], h3[id]');
const backToTopButton = document.getElementById('back-to-top');
const sidebar = document.querySelector('.sidebar');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');

function isInPageHashLink(href) {
    return typeof href === 'string' && href.startsWith('#') && href.length > 1;
}

// Smooth scroll only for same-page #anchors; allow normal navigation for /api.html, /, external URLs
navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        const href = this.getAttribute('href') || '';
        if (!isInPageHashLink(href)) {
            // Cross-page / external: do not preventDefault
            if (window.innerWidth <= 600 && sidebar) sidebar.classList.remove('show');
            return;
        }

        e.preventDefault();
        const targetId = href.slice(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement && scrollArea) {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            scrollArea.scrollTo({
                top: targetElement.offsetTop - 40,
                behavior: 'smooth'
            });

            if (window.innerWidth <= 600 && sidebar) {
                sidebar.classList.remove('show');
            }
        }
    });
});

// Highlight active nav link on scroll
if (scrollArea) {
scrollArea.addEventListener('scroll', function() {
    const scrollPosition = scrollArea.scrollTop + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionId = section.getAttribute('id');
        
        if (sectionTop <= scrollPosition && sectionId) {
            navLinks.forEach(link => {
                const href = link.getAttribute('href') || '';
                if (!isInPageHashLink(href)) return;
                link.classList.remove('active');
                if (href.slice(1) === sectionId) {
                    link.classList.add('active');
                }
            });
        }
    });
    
    // Show/hide back to top button
    if (backToTopButton) {
        if (scrollArea.scrollTop > 300) {
            backToTopButton.classList.add('show');
        } else {
            backToTopButton.classList.remove('show');
        }
    }
});
}

if (backToTopButton && scrollArea) {
    backToTopButton.addEventListener('click', function() {
        scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// --- Mobile Menu Toggle ---
if (mobileMenuBtn && sidebar) {
    mobileMenuBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        sidebar.classList.toggle('show');
    });
    
    // Close sidebar when clicking outside
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 600) {
            const isClickInsideSidebar = sidebar.contains(e.target);
            const isClickOnMenuBtn = mobileMenuBtn.contains(e.target);
            
            if (!isClickInsideSidebar && !isClickOnMenuBtn && sidebar.classList.contains('show')) {
                sidebar.classList.remove('show');
            }
        }
    });
}

// --- Code Copy Functionality ---
function addCopyButtons() {
    document.querySelectorAll('.code-block-wrapper').forEach(wrapper => {
        const header = wrapper.querySelector('.code-header');
        const codeBlock = wrapper.querySelector('.code-block');
        
        if (header && codeBlock) {
            const copyButton = document.createElement('button');
            copyButton.className = 'code-copy-btn';
            const copyLabel = isEnglishDocs() ? 'Copy' : '複製代碼';
            const copiedLabel = isEnglishDocs() ? 'Copied!' : '已複製!';
            copyButton.textContent = copyLabel;
            header.appendChild(copyButton);
            
            copyButton.addEventListener('click', function() {
                navigator.clipboard.writeText(codeBlock.textContent).then(() => {
                    copyButton.textContent = copiedLabel;
                    copyButton.classList.add('copied');
                    setTimeout(() => {
                        copyButton.textContent = copyLabel;
                        copyButton.classList.remove('copied');
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy:', err);
                });
            });
        }
    });
}

// Initialize copy buttons when page loads
window.addEventListener('load', () => {
    addCopyButtons();
    // Trigger initial scroll event for highlighting
    scrollArea.dispatchEvent(new Event('scroll'));
    initJudgeQuiz();
});

// --- Judge interview practice quiz ---
function initJudgeQuiz() {
    const root = document.getElementById('judge-quiz');
    const stage = document.getElementById('quiz-stage');
    const progressLabel = document.getElementById('quiz-progress-label');
    const progressFill = document.getElementById('quiz-progress-fill');
    if (!root || !stage || !progressLabel || !progressFill) return;

    const PASS_RATIO = 0.9;
    const en = isEnglishDocs();
    const ui = en
        ? {
              ready: 'Ready',
              lead: 'Pick a difficulty, then start. Easy = basics; Hard = edge cases.',
              start: 'Start practice',
              next: 'Next',
              results: 'See results',
              correct: 'Correct.',
              wrong: 'Not quite.',
              progress: (i, t) => `Question ${i} / ${t}`,
              done: (s, t) => `Done · ${s}/${t}`,
              pass: 'Fluent with EzLib',
              fail: 'Not yet “fluent with EzLib” — re-read the related chapters and retry',
              passHint: 'Pass line: ≥90%. Review Ch.1 declare/odom, Ch.2 ezPID.turn, Ch.7 tuner order, Ch.8 LiftSys.',
              retry: 'Try again',
              optGroup: 'Options'
          }
        : {
              ready: '準備開始',
              lead: '請先選擇難度，再開始。容易＝基礎；困難＝邊界細節。',
              start: '開始練習',
              next: '下一題',
              results: '看成績',
              correct: '正確。',
              wrong: '未中。',
              progress: (i, t) => `第 ${i} / ${t} 題`,
              done: (s, t) => `完成 · ${s}/${t}`,
              pass: '熟用 EzLib',
              fail: '未達「熟用 EzLib」——再讀相關章節後重試',
              passHint: '及格線 ≥90%。對照第一章 odom／安裝、第二章 ezPID.turn、第七章調校次序、第八章 LiftSys。',
              retry: '再試一次',
              optGroup: '選項'
          };
const questionBankZhEasy = [
        {
            q: "ezPID.drive 的距離單位是？",
            choices: ["英吋", "公分", "馬達度數", "tile"],
            answer: 0,
            explain: "drive 用英吋。"
        },
        {
            q: "日常 auton 轉向應優先用？",
            choices: ["chassis.swingToHeading", "ezPID.turn", "只用 turnToPoint", "手推改 θ"],
            answer: 1,
            explain: "優先 ezPID.turn（兩邊 pivot、最短路）。"
        },
        {
            q: "ezPID.turn 可否指定順／逆時針或鎖一邊？",
            choices: ["可以 direction", "可以 DriveSide", "唔得；永遠最短路、兩邊轉", "只可以鎖左"],
            answer: 2,
            explain: "無 direction／鎖邊；要強制方向用 turnTo*，鎖邊用 swingTo*。"
        },
        {
            q: "安裝 EzLib 時要另外 pros c apply LemLib 嗎？",
            choices: ["一定要先裝 LemLib", "唔使；zip 已含 LemLib", "只裝 clangd 就得", "要手動 git clone"],
            answer: 1,
            explain: "下載 EzLib zip 開專案即可，LemLib 已內含。"
        },
        {
            q: "垂直追蹤輪在車左邊，offset 符號應係？",
            choices: ["正（＋）", "負（−）", "永遠 0", "同輪徑一樣"],
            answer: 1,
            explain: "垂直輪：左−／右＋；水平輪：後−／前＋。"
        },
        {
            q: "OdomSensors 冇追蹤輪嗰個參數填？",
            choices: ["0", "false", "nullptr", "空字串"],
            answer: 2,
            explain: "冇就填 nullptr。"
        },
        {
            q: "PID 調校建議次序？",
            choices: ["drive → turn → head", "head → drive → turn", "turn → drive → head", "三套一齊亂調"],
            answer: 2,
            explain: "先 turnPID，再 drivePID，最後 headPID。"
        },
        {
            q: "bindEzDrive 之後 moveToPose／turnTo*／swingTo* 出力主要靠？",
            choices: ["建構時 LemLib gains", "ezPID 同一套", "另一獨立 angular", "只改畫面"],
            answer: 1,
            explain: "bind 後共用 ezPID。"
        },
        {
            q: "LiftSys alwaysCoast(true) 的意思？",
            choices: [
                "連 moveTo 都永遠 COAST",
                "手動 COAST；moveTo／hold 仍 HOLD",
                "關閉 soft limit",
                "只改顯示唔改 brake"
            ],
            answer: 1,
            explain: "手動永遠 COAST；閉環仍 HOLD。"
        },
        {
            q: "setCoastBelow 主要用途？",
            choices: ["提高 max 限位", "低位額外 coast 防過熱", "強制 raise gains", "取代 alwaysCoast"],
            answer: 1,
            explain: "低過 threshold 額外 coast。"
        },
        {
            q: "swingToHeading 必填邊個參數？",
            choices: ["lead", "DriveSide（鎖邊）", "只填 timeout", "必須 forwards=false"],
            answer: 1,
            explain: "要指定 DriveSide::LEFT 或 RIGHT。"
        },
        {
            q: "要改 Dash DRV／MCH 溫度對應，應改？",
            choices: ["dash_config", "telem_dash.cpp 庫檔", "liblvgl", "auton_select"],
            answer: 0,
            explain: "改 customs/dash_config。"
        },
        {
            q: "MotorGroup.get_temperature(index) 的 index？",
            choices: ["smart-port 號", "宣告 list 次序（0 起）", "負 port", "隨縁"],
            answer: 1,
            explain: "係 list 次序，唔係 port 號。"
        },
        {
            q: "長 auton 全程只信 odom 有咩問題？",
            choices: ["ezPID 行唔遠", "會漂移，中段要 reset", "PROS 禁止 getPose", "moveToPose 無位姿"],
            answer: 1,
            explain: "碰撞／打滑累積誤差。"
        },
        {
            q: "getRealPose 主要做咩？",
            choices: ["必須 CAD offset", "距離感測相對校正", "等同 wallReset", "只改 θ"],
            answer: 1,
            explain: "用距離感測做相對位姿校正。"
        },
        {
            q: "練習場入 PID tuner？",
            choices: ["接場控後撳 X", "拔場控後 X+A", "一定要有 SD", "DOWN+Y"],
            answer: 1,
            explain: "拔場控，X+A。"
        },
        {
            q: "PID 頁 Brain「Manual」掣做咩？",
            choices: [
                "永久退出 tuner",
                "暫時切手控推車／機構，再撳關返繼續調",
                "只 Print CSV",
                "等同 force_idle 每 tick"
            ],
            answer: 1,
            explain: "Manual 暫時恢復搖桿手控，方便測完推返位；再開返繼續用 L1／B 等測。"
        },
        {
            q: "timeout 單位？",
            choices: ["秒", "毫秒；到期停該次運動", "LVGL 幀", "tick 後 wallReset"],
            answer: 1,
            explain: "毫秒。"
        },
        {
            q: "set_heading_constants 服務邊個？",
            choices: ["moveToPose 角向", "drive 直線鎖向", "全部 swingTo", "只改手掣字"],
            answer: 1,
            explain: "heading PID 服務 ezPID.drive 鎖向。"
        },
        {
            q: "LiftSys port 反轉點寫？",
            choices: ["負 port", "reversed = true", "負 gear_ratio", "setVoltage 負號就得"],
            answer: 1,
            explain: "port 1..21；reversed=true；gear_ratio>0。"
        },
        {
            q: "場控接上後 PID tuner？",
            choices: ["繼續開住調", "關閉／teardown UI", "自動 autonomous", "只停動畫"],
            answer: 1,
            explain: "場控會關 tuner／釋放 PID UI。"
        }
    ];

    const questionBankEnEasy = [
        {
            q: "Unit for ezPID.drive distance?",
            choices: ["Inches", "Centimeters", "Motor degrees", "Tiles"],
            answer: 0,
            explain: "Drive uses inches."
        },
        {
            q: "Preferred API for normal auton turns?",
            choices: ["chassis.swingToHeading", "ezPID.turn", "turnToPoint only", "Push the bot"],
            answer: 1,
            explain: "Prefer ezPID.turn (both sides, shortest path)."
        },
        {
            q: "Can ezPID.turn pick CW/CCW or lock one side?",
            choices: ["Yes, direction", "Yes, DriveSide", "No; shortest path, both sides", "Left only"],
            answer: 2,
            explain: "No direction/side lock; use turnTo* or swingTo* when needed."
        },
        {
            q: "Must you pros c apply LemLib separately for EzLib zip?",
            choices: ["Always first", "No; zip already includes LemLib", "clangd only", "git clone LemLib"],
            answer: 1,
            explain: "Open the EzLib zip project; LemLib is bundled."
        },
        {
            q: "Vertical tracking wheel on the left — offset sign?",
            choices: ["Positive (+)", "Negative (−)", "Always 0", "Same as diameter"],
            answer: 1,
            explain: "Vertical: left− / right+; horizontal: back− / front+."
        },
        {
            q: "Unused OdomSensors slot should be?",
            choices: ["0", "false", "nullptr", '""'],
            answer: 2,
            explain: "Pass nullptr if unused."
        },
        {
            q: "PID tuner order?",
            choices: ["drive → turn → head", "head → drive → turn", "turn → drive → head", "All at once"],
            answer: 2,
            explain: "turnPID, then drivePID, then headPID."
        },
        {
            q: "After bindEzDrive, moveToPose / turnTo* / swingTo* use?",
            choices: ["Ctor LemLib gains", "Shared ezPID", "Separate angular set", "UI only"],
            answer: 1,
            explain: "Bound motions share ezPID."
        },
        {
            q: "alwaysCoast(true) means?",
            choices: [
                "Even moveTo always COAST",
                "Manual COAST; moveTo/hold still HOLD",
                "Disables soft limits",
                "Display-only"
            ],
            answer: 1,
            explain: "Manual COAST; closed-loop still HOLD."
        },
        {
            q: "setCoastBelow is mainly for?",
            choices: ["Raising max limit", "Extra low-angle coast vs heat", "Forcing raise gains", "Replacing alwaysCoast"],
            answer: 1,
            explain: "Coast below a threshold to reduce stall heat."
        },
        {
            q: "swingToHeading requires which argument?",
            choices: ["lead", "DriveSide (locked side)", "timeout only", "forwards=false always"],
            answer: 1,
            explain: "DriveSide::LEFT or RIGHT is required."
        },
        {
            q: "Where do you map Dash DRV/MCH temps?",
            choices: ["dash_config", "telem_dash.cpp library", "liblvgl", "auton_select"],
            answer: 0,
            explain: "Edit customs/dash_config."
        },
        {
            q: "MotorGroup.get_temperature(index) index is?",
            choices: ["Smart-port number", "Ctor list order (0-based)", "Negative port", "Random"],
            answer: 1,
            explain: "List order, not port number."
        },
        {
            q: "Why not trust odom alone for a full auton?",
            choices: ["ezPID can't go far", "Drift; mid-run resets needed", "getPose banned", "moveToPose has no pose"],
            answer: 1,
            explain: "Collisions/slip accumulate error."
        },
        {
            q: "getRealPose mainly does?",
            choices: ["Requires CAD offset", "Relative correction via distance sensors", "Same as wallReset", "Theta only"],
            answer: 1,
            explain: "Relative pose correction from distance sensors."
        },
        {
            q: "Open PID tuner in practice?",
            choices: ["X while field plugged", "Unplug field, then X+A", "SD required", "DOWN+Y"],
            answer: 1,
            explain: "Field unplugged; X+A."
        },
        {
            q: "Brain PID page Manual button does what?",
            choices: [
                "Exits the tuner for good",
                "Temporarily hand-drive / mechanisms; tap again to keep tuning",
                "Only prints CSV",
                "force_idle every tick"
            ],
            answer: 1,
            explain: "Manual restores sticks so you can reposition between test runs, then turn it off to resume L1/B tests."
        },
        {
            q: "timeout unit?",
            choices: ["Seconds", "Milliseconds; ends that motion", "LVGL frames", "Ticks then wallReset"],
            answer: 1,
            explain: "Milliseconds."
        },
        {
            q: "set_heading_constants serves?",
            choices: ["moveToPose angular", "Heading lock during drive()", "All swingTo", "Controller text only"],
            answer: 1,
            explain: "Heading PID for ezPID.drive lock."
        },
        {
            q: "How do you reverse a LiftSys motor?",
            choices: ["Negative port", "reversed = true", "Negative gear_ratio", "Negative setVoltage only"],
            answer: 1,
            explain: "Ports 1..21; reversed=true; gear_ratio>0."
        },
        {
            q: "When field control connects, PID tuner?",
            choices: ["Stays open", "Tears down / closes UI", "Runs autonomous", "Stops anim only"],
            answer: 1,
            explain: "Field connection force-offs the tuner UI."
        }
    ];

    const questionBankZhHard = [
        {
            q: "省略 async：ezPID.drive vs LemLib moveToPoint 預設？",
            choices: [
                "兩者皆 async",
                "ezPID 預設阻塞；LemLib 多數 async",
                "兩者皆阻塞",
                "只有 turn 阻塞"
            ],
            answer: 1,
            explain: "EzDrive 預設 async=false；LemLib 多數運動預設 true。"
        },
        {
            q: "wallReset('x', …) 實際鎖邊軸做 0？",
            choices: ["X=0", "Y=0（字母易反）", "X 同 Y", "只改 θ"],
            answer: 1,
            explain: "'x' → setPose(x, 0, θ)，鎖 Y=0。"
        },
        {
            q: "ezPID.turn 內部對誤差大致點處理？",
            choices: ["永遠順時針", "wrap180 最短路", "永遠逆時針", "跟 DriveSide"],
            answer: 1,
            explain: "wrap／最短路徑；無 CW／CCW 參數。"
        },
        {
            q: "強制要逆時針轉到 −90°，應？",
            choices: [
                "ezPID.turn(-90) 保證 CCW",
                "chassis.turnToHeading(-90, …, {.direction = CCW})",
                "swingTo 一定 CCW",
                "set_heading_constants"
            ],
            answer: 1,
            explain: "要用 turnToHeading 的 direction。"
        },
        {
            q: "teleopAnalog 喺 moveTo 途中？",
            choices: ["即刻搶控制", "忽略 stick", "自動 alwaysCoast", "取消 soft limit"],
            answer: 1,
            explain: "Mode::Move 會忽略 stick。"
        },
        {
            q: "alwaysCoast(true) 之後 moveTo(\"high\")？",
            choices: ["到位用 COAST", "仍然 HOLD＋FF", "被拒絕", "變 setVoltage"],
            answer: 1,
            explain: "閉環唔受 alwaysCoast 影響，仍 HOLD。"
        },
        {
            q: "水平追蹤輪裝喺車頭（前），offset？",
            choices: ["負", "正", "必須同垂直一樣", "填輪徑"],
            answer: 1,
            explain: "水平：前＋／後−。"
        },
        {
            q: "向前推車垂直 encoder 讀數減少，應？",
            choices: ["加大 offset", "reverse（負 port／ADI true）", "改 track width", "關 IMU"],
            answer: 1,
            explain: "向前應增加；減少就 reverse。"
        },
        {
            q: "頭未穩就先調 headPID 會？",
            choices: ["更快收斂", "同 drive／turn 拖累，難分邊套", "自動忽略 heading", "只影響 swing"],
            answer: 1,
            explain: "drive 用 heading hold；turn／drive 亂就分唔清。"
        },
        {
            q: "LiftSys raise／lower gains：error<0 用邊套？",
            choices: ["raise", "lower", "永遠 raise", "schedule 先"],
            answer: 1,
            explain: "error≥0 raise；error<0 lower。"
        },
        {
            q: "bind 後建構時 LemLib ControllerSettings？",
            choices: ["仍係主增益", "大致擱置，走 ezPID", "只影響 swing", "auton 自動還原"],
            answer: 1,
            explain: "常用 unused_pid；實際走 ezPID。"
        },
        {
            q: "getRealPose 大斜角／低 confidence？",
            choices: ["照寫", "回 −1 crash", "跳過，回 expected", "改 wallReset"],
            answer: 2,
            explain: "不可信就跳過。"
        },
        {
            q: "inline PID {.p,.i,.d} 完之後？",
            choices: ["永久改全域", "恢復全域；startI 唔跟住永改", "連 startI 永改", "只改 UI"],
            answer: 1,
            explain: "單次覆寫後恢復全域。"
        },
        {
            q: "swingTo 同 turnTo 最大分別？",
            choices: ["單位唔同", "swing 鎖一邊；turn 兩邊 pivot", "swing 唔用 PID", "turn 一定 async"],
            answer: 1,
            explain: "swing 用 DriveSide 鎖一邊。"
        },
        {
            q: "練習場 DOWN+B？",
            choices: ["清 traveled", "跑 autonomous()", "開 tuner", "刪 LVGL"],
            answer: 1,
            explain: "DOWN+B 執行 autonomous()。"
        },
        {
            q: "PID Manual 開住時，邊啲會發生？",
            choices: [
                "仍鎖死搖桿，只改畫面邊框",
                "搖桿推底盤；mechanism 可用；掣面顯示 Manual*",
                "自動跑 ±24″ drive",
                "等同接場控 teardown"
            ],
            answer: 1,
            explain: "manual_override 時 apply_drive；掣顯示 Manual*；退出／場控會自動關。"
        },
        {
            q: "ezPID.waitUntilDone 大致等？",
            choices: ["只等 1ms", "motions_pending==0 且底盤唔再 inMotion", "永遠等 SD", "只等 LiftSys"],
            answer: 1,
            explain: "等運動清完；長 LemLib 運動可用 chassis.waitUntilDone。"
        },
        {
            q: "同一 port 再宣告 pros::Motor 同 MotorGroup？",
            choices: ["OK 方便讀溫", "會搶 reverse／encoder，危險", "自動合併", "只影響氣動"],
            answer: 1,
            explain: "禁止重複宣告同一 port。"
        },
        {
            q: "setCoastBelow(50) 同 alwaysCoast(true) 可並用？",
            choices: ["互斥", "可以；低位再額外 coast", "會取消 HOLD 閉環", "只留一個生效"],
            answer: 1,
            explain: "可並用：手動 COAST＋低位額外防熱。"
        },
        {
            q: "turnToPoint／swingToPoint 目標太近（≪10\"）？",
            choices: ["更準", "較難準，宜遠啲", "自動改 drive", "忽略 timeout"],
            answer: 1,
            explain: "官方建議勿對太近嘅點轉向。"
        },
        {
            q: "LiftSys soft min／max 對手動？",
            choices: ["只擋 moveTo", "手動／PID 都硬擋；反向可拉離", "只 warning", "要自己 if"],
            answer: 1,
            explain: "有 limit 時 setVoltage／PID 都不可穿；反向永遠 OK。"
        }
    ];

    const questionBankEnHard = [
        {
            q: "Default async: ezPID.drive vs LemLib moveToPoint?",
            choices: [
                "Both async",
                "ezPID blocks by default; LemLib often async",
                "Both block",
                "Only turn blocks"
            ],
            answer: 1,
            explain: "EzDrive default async=false; LemLib motions often default true."
        },
        {
            q: "wallReset('x', …) zeros which axis?",
            choices: ["X=0", "Y=0 (letter is easy to reverse)", "Both X and Y", "Theta only"],
            answer: 1,
            explain: "'x' → setPose(x, 0, θ); locks Y=0."
        },
        {
            q: "How does ezPID.turn treat heading error?",
            choices: ["Always CW", "wrap180 shortest path", "Always CCW", "Follows DriveSide"],
            answer: 1,
            explain: "Shortest path; no CW/CCW argument."
        },
        {
            q: "Need forced CCW to −90°?",
            choices: [
                "ezPID.turn(-90) guarantees CCW",
                "chassis.turnToHeading(-90, …, {.direction = CCW})",
                "swing always CCW",
                "set_heading_constants"
            ],
            answer: 1,
            explain: "Use turnToHeading direction."
        },
        {
            q: "teleopAnalog during moveTo?",
            choices: ["Steals control immediately", "Ignores stick", "Forces alwaysCoast", "Clears soft limits"],
            answer: 1,
            explain: "Mode::Move ignores stick."
        },
        {
            q: "After alwaysCoast(true), moveTo(\"high\")?",
            choices: ["Settles in COAST", "Still HOLD + FF", "Rejected", "Becomes setVoltage"],
            answer: 1,
            explain: "Closed-loop still HOLD."
        },
        {
            q: "Horizontal tracking wheel at the front — offset?",
            choices: ["Negative", "Positive", "Must match vertical", "Use diameter"],
            answer: 1,
            explain: "Horizontal: front+ / back−."
        },
        {
            q: "Push forward; vertical encoder decreases — fix?",
            choices: ["Increase offset", "Reverse sensor", "Change track width", "Disable IMU"],
            answer: 1,
            explain: "Forward should increase counts."
        },
        {
            q: "Tuning headPID before turn/drive are stable?",
            choices: ["Faster", "Coupled mess; hard to tell which PID", "Heading auto-disabled", "Only affects swing"],
            answer: 1,
            explain: "Drive uses heading hold; tune turn then drive first."
        },
        {
            q: "LiftSys error<0 uses which gains?",
            choices: ["raise", "lower", "Always raise", "Schedule only"],
            answer: 1,
            explain: "error≥0 raise; error<0 lower."
        },
        {
            q: "After bind, ctor LemLib ControllerSettings?",
            choices: ["Still primary gains", "Mostly unused; ezPID runs", "Swing only", "Restored each auton"],
            answer: 1,
            explain: "Often unused_pid(); output via ezPID."
        },
        {
            q: "getRealPose on bad angle / low confidence?",
            choices: ["Force write", "Return -1 and crash", "Skip; return expected", "Call wallReset"],
            answer: 2,
            explain: "Skip unreliable corrections."
        },
        {
            q: "After inline PID {.p,.i,.d}?",
            choices: ["Globals stay overwritten", "Globals restore; startI not permanently changed that way", "startI permanently changes", "UI only"],
            answer: 1,
            explain: "One-shot override then restore."
        },
        {
            q: "Biggest swingTo vs turnTo difference?",
            choices: ["Units differ", "swing locks one side; turn pivots both", "swing has no PID", "turn is always async"],
            answer: 1,
            explain: "DriveSide locks one half."
        },
        {
            q: "Practice DOWN+B?",
            choices: ["Clear traveled", "Run autonomous()", "Open tuner", "Wipe LVGL"],
            answer: 1,
            explain: "DOWN+B runs autonomous()."
        },
        {
            q: "With PID Manual on, what happens?",
            choices: [
                "Sticks still locked; border only",
                "Sticks drive chassis; mechanisms work; button shows Manual*",
                "Auto-runs ±24″ drive",
                "Same as field-control teardown"
            ],
            answer: 1,
            explain: "manual_override runs apply_drive; Manual* on UI; exit/field clears it."
        },
        {
            q: "ezPID.waitUntilDone waits until?",
            choices: ["1 ms", "motions_pending==0 and chassis not inMotion", "SD flush", "LiftSys only"],
            answer: 1,
            explain: "Waits for motions to clear."
        },
        {
            q: "Second pros::Motor on a MotorGroup port?",
            choices: ["OK for temps", "Fights reverse/encoder — don't", "Auto-merged", "Pneumatics only"],
            answer: 1,
            explain: "Never dual-declare the same port."
        },
        {
            q: "setCoastBelow + alwaysCoast together?",
            choices: ["Mutually exclusive", "OK; low-angle extra coast", "Cancels closed-loop HOLD", "Only one applies"],
            answer: 1,
            explain: "Can combine: manual COAST + low-angle heat protect."
        },
        {
            q: "turnToPoint/swingToPoint to a very near point?",
            choices: ["More accurate", "Harder; prefer farther targets", "Becomes drive", "Ignores timeout"],
            answer: 1,
            explain: "Avoid facing points closer than ~10\"."
        },
        {
            q: "LiftSys soft limits vs manual?",
            choices: ["Only clamp moveTo", "Hard-block manual/PID; reverse OK", "Warn only", "DIY if each loop"],
            answer: 1,
            explain: "Limits block setVoltage/PID; reverse always allowed."
        }
    ];

    let difficulty = (localStorage.getItem('ezlib-quiz-difficulty') === 'hard') ? 'hard' : 'easy';

    const betaPatchesZh = {
        "ezPID.turn 可否指定順／逆時針或鎖一邊？": {
            choices: [
                "可以：params 用 TurnDir；鎖邊用 ezPID.swing(LockSide)",
                "完全唔得，永遠最短路",
                "只可以鎖左",
                "一定要 chassis.turnToHeading"
            ],
            answer: 0,
            explain: "預設 TurnDir::shortest。強制 CW／CCW 寫喺 params；鎖一邊用 swing，唔係舊 turn API。"
        },
        "bindEzDrive 之後 moveToPose／turnTo*／swingTo* 出力主要靠？": {
            q: "2.3.0：moveToPose／turnTo*／swingTo* 出力主要靠？",
            choices: ["ezPID 同一套", "Chassis lateral／angular ControllerSettings", "另一套 heading PID", "只改畫面"],
            answer: 1,
            explain: "2.2.0 起已分拆，LemLib 運動唔再 bind 去 ezPID。"
        },
        "ezPID.turn 內部對誤差大致點處理？": {
            choices: ["永遠順時針", "預設 shortest；可改 TurnDir::CW／CCW", "永遠逆時針", "跟 LockSide"],
            answer: 1,
            explain: "唔寫 direction 就最短路；要單向就傳 TurnDir。"
        },
        "強制要逆時針轉到 −90°，應？": {
            choices: [
                "ezPID.turn(-90) 一定 CCW",
                "ezPID.turn(-90, timeout, {.direction = TurnDir::CCW})",
                "swing 一定 CCW",
                "set_heading_constants"
            ],
            answer: 1,
            explain: "方向寫喺 EzPIDMotionParams，唔好再當 turn 冇 direction。"
        },
        "inline PID {.p,.i,.d} 完之後？": {
            q: "2.3.0 單次覆寫 PID 點寫，完之後？",
            choices: [
                "{.p,.i,.d} 而且永久改全域",
                "具名 .kP／.kI／.kD，運動結束後還原",
                "短寫第四個數就係 kP：{127, 40, 5, 12}",
                "只改 UI"
            ],
            answer: 1,
            explain: "PID 只用具名欄位，唔好同 {maxSpeed, minSpeed, early_exit} 短寫混用。"
        },
        "bind 後建構時 LemLib ControllerSettings？": {
            q: "2.3.0 Chassis 的 ControllerSettings？",
            choices: ["可以全 0，因為走 ezPID", "係 LemLib 運動嘅真增益", "只影響 ezPID.swing", "auton 完自動變返 ezPID"],
            answer: 1,
            explain: "lateral／angular 要填真實增益；ezPID.set_* 只影響 drive／turn／swing。"
        }
    };

    const betaPatchesEn = {
        "Can ezPID.turn pick CW/CCW or lock one side?": {
            choices: [
                "Yes: TurnDir in params; lock a side with ezPID.swing(LockSide)",
                "No; always shortest, both sides",
                "Left only",
                "Only chassis.turnToHeading"
            ],
            answer: 0,
            explain: "Default is TurnDir::shortest. CW/CCW go in params; a locked side uses swing."
        },
        "After bindEzDrive, moveToPose / turnTo* / swingTo* use?": {
            q: "On 2.3.0, moveToPose / turnTo* / swingTo* use?",
            choices: ["Shared ezPID", "Chassis lateral / angular ControllerSettings", "Heading PID", "UI only"],
            answer: 1,
            explain: "Since 2.2.0 those motions are not bound through ezPID."
        },
        "How does ezPID.turn treat heading error?": {
            choices: ["Always CW", "shortest by default; TurnDir::CW / CCW optional", "Always CCW", "Follows LockSide"],
            answer: 1,
            explain: "Omit direction for the short way; pass TurnDir to force one side."
        },
        "Need forced CCW to −90°?": {
            choices: [
                "ezPID.turn(-90) guarantees CCW",
                "ezPID.turn(-90, timeout, {.direction = TurnDir::CCW})",
                "swing always CCW",
                "set_heading_constants"
            ],
            answer: 1,
            explain: "Direction lives on EzPIDMotionParams."
        },
        "After inline PID {.p,.i,.d}?": {
            q: "On 2.3.0, how do you override PID for one move?",
            choices: [
                "{.p,.i,.d} and it sticks forever",
                "Named .kP / .kI / .kD; restored when the motion ends",
                "Fourth short-form number is kP: {127, 40, 5, 12}",
                "UI only"
            ],
            answer: 1,
            explain: "PID fields are named only. Do not mix them with {maxSpeed, minSpeed, early_exit}."
        },
        "After bind, ctor LemLib ControllerSettings?": {
            q: "On 2.3.0, Chassis ControllerSettings are?",
            choices: ["Zeros are fine; ezPID runs the motion", "The real gains for LemLib motions", "Only ezPID.swing", "Reset to ezPID after auton"],
            answer: 1,
            explain: "lateral / angular must be real. ezPID.set_* only affects drive / turn / swing."
        }
    };

    function currentBank() {
        const bank = en
            ? (difficulty === 'hard' ? questionBankEnHard : questionBankEnEasy)
            : (difficulty === 'hard' ? questionBankZhHard : questionBankZhEasy);
        const ver = document.documentElement.getAttribute('data-docs-version');
        if (ver !== 'beta' && ver !== '2.3.1') return bank;
        const patches = en ? betaPatchesEn : betaPatchesZh;
        return bank.map((item) => {
            const patch = patches[item.q];
            return patch ? Object.assign({}, item, patch) : item;
        });
    }

    function leadForDifficulty() {
        if (en) {
            return difficulty === 'hard'
                ? 'Hard · 21 edge cases (async, wallReset, turn direction, alwaysCoast, Manual mode, offsets, …).'
                : 'Easy · 21 basics (units, prefer ezPID.turn, zip install, odom offsets, tuner order, Manual, LiftSys).';
        }
        return difficulty === 'hard'
            ? '困難 · 21 題邊界（async、wallReset、轉向方向、alwaysCoast、Manual mode、offset 等）。'
            : '容易 · 21 題基礎（單位、優先 ezPID.turn、zip 安裝、odom offset、調校次序、Manual、LiftSys）。';
    }

let session = [];
    let index = 0;
    let score = 0;
    let answered = false;

    function shuffleInPlace(arr) {
        for (let i = arr.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function buildSession() {
        const bank = currentBank();
        const order = shuffleInPlace(bank.map((_, i) => i));
        session = order.map((qi) => {
            const src = bank[qi];
            const choiceOrder = shuffleInPlace(src.choices.map((_, i) => i));
            const choices = choiceOrder.map((ci) => src.choices[ci]);
            const answer = choiceOrder.indexOf(src.answer);
            return { q: src.q, choices, answer, explain: src.explain };
        });
    }

    function startSession() {
        buildSession();
        index = 0;
        score = 0;
        answered = false;
        renderQuestion();
    }

    function setProgress(label, ratio) {
        progressLabel.textContent = label;
        progressFill.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
    }

    function showIntro() {
        index = 0;
        score = 0;
        answered = false;
        session = [];
        setProgress(ui.ready, 0);
        const easyLabel = en ? 'Easy' : '容易';
        const hardLabel = en ? 'Hard' : '困難';
        stage.innerHTML = `
            <div class="judge-quiz-diff">
                <label for="quiz-difficulty">${en ? 'Difficulty' : '難度'}</label>
                <select id="quiz-difficulty" aria-label="${en ? 'Difficulty' : '難度'}">
                    <option value="easy" ${difficulty === 'easy' ? 'selected' : ''}>${easyLabel}</option>
                    <option value="hard" ${difficulty === 'hard' ? 'selected' : ''}>${hardLabel}</option>
                </select>
            </div>
            <p class="judge-quiz-lead">${leadForDifficulty()}</p>
            <button type="button" id="quiz-start-btn" class="judge-quiz-btn primary">${ui.start}</button>
        `;
        const diffSel = stage.querySelector('#quiz-difficulty');
        diffSel.addEventListener('change', () => {
            difficulty = diffSel.value === 'hard' ? 'hard' : 'easy';
            localStorage.setItem('ezlib-quiz-difficulty', difficulty);
            showIntro();
        });
        stage.querySelector('#quiz-start-btn').addEventListener('click', startSession);
    }

    function renderQuestion() {
        answered = false;
        const item = session[index];
        const total = session.length;
        setProgress(ui.progress(index + 1, total), index / total);
        stage.innerHTML = `
            <p class="judge-quiz-q">${item.q}</p>
            <div class="judge-quiz-options" role="group" aria-label="${ui.optGroup}"></div>
            <p class="judge-quiz-feedback" id="quiz-feedback"></p>
            <div class="judge-quiz-actions">
                <button type="button" id="quiz-next-btn" class="judge-quiz-btn primary" disabled>${ui.next}</button>
            </div>
        `;
        const optionsEl = stage.querySelector('.judge-quiz-options');
        const feedback = stage.querySelector('#quiz-feedback');
        const nextBtn = stage.querySelector('#quiz-next-btn');

        item.choices.forEach((text, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'judge-quiz-option';
            btn.textContent = `${String.fromCharCode(65 + i)}. ${text}`;
            btn.addEventListener('click', () => {
                if (answered) return;
                answered = true;
                const correct = i === item.answer;
                if (correct) score += 1;
                optionsEl.querySelectorAll('.judge-quiz-option').forEach((el, j) => {
                    el.disabled = true;
                    if (j === item.answer) el.classList.add('correct');
                    if (j === i && !correct) el.classList.add('wrong');
                });
                feedback.className = `judge-quiz-feedback ${correct ? 'ok' : 'bad'}`;
                feedback.textContent = (correct ? ui.correct : ui.wrong) + ' ' + item.explain;
                nextBtn.disabled = false;
                nextBtn.textContent = index === total - 1 ? ui.results : ui.next;
                setProgress(ui.progress(index + 1, total), (index + 1) / total);
            });
            optionsEl.appendChild(btn);
        });

        nextBtn.addEventListener('click', () => {
            if (!answered) return;
            if (index >= total - 1) {
                renderResult();
            } else {
                index += 1;
                renderQuestion();
            }
        });
    }

    function renderResult() {
        const total = session.length;
        const pct = score / total;
        const pass = pct >= PASS_RATIO;
        const pctLabel = Math.round(pct * 100);
        setProgress(ui.done(score, total), 1);
        stage.innerHTML = `
            <div class="judge-quiz-result">
                <p class="score-line">${score} / ${total} (${pctLabel}%)</p>
                <p class="${pass ? 'pass' : 'fail'}">${pass ? ui.pass : ui.fail}</p>
                <p class="judge-quiz-lead" style="margin-top:12px;">${ui.passHint}</p>
                <div class="judge-quiz-actions">
                    <button type="button" id="quiz-retry-btn" class="judge-quiz-btn primary">${ui.retry}</button>
                </div>
            </div>
        `;
        stage.querySelector('#quiz-retry-btn').addEventListener('click', showIntro);
    }

    showIntro();
}