const readingSize = document.querySelector('#reading-size');

function setReadingSize(large) {
    document.body.classList.toggle('large', large);
    readingSize.setAttribute('aria-pressed', String(large));
    readingSize.textContent = large ? '退出大字版' : '大字版';
}

setReadingSize(localStorage.getItem('large') === '1');
readingSize.addEventListener('click', () => {
    const large = !document.body.classList.contains('large');
    setReadingSize(large);
    localStorage.setItem('large', large ? '1' : '0');
});

const quizGroups = [
    [
        ['陌生电话让你共享屏幕', '对方自称客服，说要帮你取消扣费。', '跟着对方打开共享', '挂断后自行核实', '共享屏幕可能暴露短信和付款页面。请从官方应用自行查找客服。'],
        ['熟人突然发消息借钱', '对方说很急，还发来一个陌生收款账户。', '按消息马上转账', '用保存的号码打电话确认', '熟人的账号可能被冒用。先用平时保存的号码联系本人。'],
        ['有人索要短信验证码', '对方称提供验证码才能领取礼品。', '发出验证码领取礼品', '保管好验证码并停止联系', '验证码可能用于登录或付款。请自己保管。']
    ],
    [
        ['群里推荐保本高收益', '陌生人请你把钱转给所谓的投资老师。', '先转小额试一试', '暂缓转账并核实', '陌生群聊中的收益承诺需要核实，先别转账。'],
        ['收到快递理赔链接', '短信称快递丢失，请你点链接填写银行卡信息。', '从购物平台核对订单', '点短信链接填资料', '打开购物平台或快递官方渠道查证。留意消息中的陌生链接。', true],
        ['免费领取养生礼品', '对方说礼品免费，但要先交保证金。', '先缴费锁定名额', '拒绝交保证金', '遇到借免费礼品要求付款的情况，先停下来核实。']
    ],
    [
        ['视频里有人自称亲戚', '对方说手机坏了，要你转钱到新账户。', '用原号码或其他亲友再次确认', '看到人脸就转账', '急事也要独立核实身份，再决定是否转账。', true],
        ['有人自称平台客服', '对方来电要求你把钱转进一个所谓的安全账户。', '按对方指导转账', '结束通话，从官方渠道核实', '陌生来电给出的收款账户不能当作可信账户。应从官方渠道核实。'],
        ['收到陌生的付款二维码', '对方说扫码是为了给你退款。', '在原订单中查找退款入口', '扫陌生二维码并确认', '优先从原订单查看退款进度。确认页面时留意是否实际在付款。', true]
    ]
];

const quizCards = document.querySelector('#quiz-cards');
const quizProgress = document.querySelector('#quiz-progress');
const quizKey = 'wenhua-quiz-group';
const previousGroup = sessionStorage.getItem(quizKey);
let quizGroup = previousGroup === null ? 0 : (Number(previousGroup) + 1) % quizGroups.length;

function renderQuiz() {
    quizCards.replaceChildren();
    for (const [title, prompt, first, second, explanation, firstIsCorrect = false] of quizGroups[quizGroup]) {
        const card = document.createElement('article');
        card.className = 'scenario';
        const heading = document.createElement('h3');
        heading.textContent = title;
        const instruction = document.createElement('p');
        instruction.textContent = prompt;
        const feedback = document.createElement('p');
        feedback.className = 'feedback';
        feedback.setAttribute('role', 'status');
        card.append(heading, instruction);
        for (const [index, answer] of [first, second].entries()) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = answer;
            button.addEventListener('click', () => {
                const correct = (index === 0) === firstIsCorrect;
                feedback.textContent = (correct ? '做得对。' : '再想想。') + explanation;
            });
            card.append(button);
        }
        card.append(feedback);
        quizCards.append(card);
    }
    sessionStorage.setItem(quizKey, String(quizGroup));
    quizProgress.textContent = '第 ' + (quizGroup + 1) + ' 组，共 ' + quizGroups.length + ' 组';
}

document.querySelector('#refresh-quiz').addEventListener('click', () => {
    quizGroup = (quizGroup + 1) % quizGroups.length;
    renderQuiz();
});
renderQuiz();

const suggestions = {
    contact: '约一个固定的通话时间。先从十分钟开始，聊一件这周想分享的事。',
    phone: '打开数字助老课堂，邀请家人陪你练习一次视频电话。',
    company: '向所在社区服务站询问近期的兴趣活动，或约熟悉的朋友一起参加。'
};
document.querySelector('#needs-form').addEventListener('submit', event => {
    event.preventDefault();
    const chosen = [...event.currentTarget.querySelectorAll('input:checked')];
    const result = document.querySelector('#needs-result');
    result.replaceChildren();
    if (chosen.length === 0) {
        result.textContent = '可以先勾选一项，再查看对应的建议。';
        return;
    }
    const list = document.createElement('ul');
    for (const input of chosen) {
        const item = document.createElement('li');
        item.textContent = suggestions[input.value];
        list.append(item);
    }
    result.append(list);
});

const registrationForm = document.querySelector('#registration-form');
const serviceLabels = {
    contact: '多和家人联系',
    phone: '学手机或视频通话',
    company: '参加文化活动或聊天陪伴',
    other: '其他'
};

document.querySelector('#copy-needs').addEventListener('click', () => {
    for (const choice of document.querySelectorAll('#needs-form input:checked')) {
        registrationForm.querySelector('input[value="' + choice.value + '"]').checked = true;
    }
    registrationForm.elements.namedItem('name').focus({preventScroll: true});
});

registrationForm.addEventListener('input', event => {
    event.target.setCustomValidity('');
});

registrationForm.addEventListener('submit', event => {
    event.preventDefault();
    for (const key of ['name', 'details']) {
        const field = registrationForm.elements.namedItem(key);
        if (!field.value.trim()) {
            field.setCustomValidity(key === 'name' ? '请填写称呼。' : '请说明你需要什么帮助。');
            field.reportValidity();
            return;
        }
    }

    const data = new FormData(registrationForm);
    const field = key => String(data.get(key) ?? '').trim() || '未填写';
    const services = data.getAll('service').map(value => serviceLabels[value]);
    const lines = [
        '文化暖巢 · 陪伴服务需求登记单',
        '称呼：' + field('name'),
        '联系电话：' + field('phone'),
        '所在社区或村：' + field('community'),
        '方便联系的时间：' + field('availability'),
        '服务类型：' + (services.join('、') || '未选择'),
        '具体需求：' + field('details')
    ];

    const file = new Blob(['\uFEFF', lines.join('\r\n')], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = '陪伴服务需求登记单.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const lessonStatus = document.querySelector('#lesson-audio-status');
let activeLesson = null;

function finishLesson() {
    if (!activeLesson) return;
    activeLesson.button.textContent = '▶ 播放本课语音';
    activeLesson = null;
}

for (const button of document.querySelectorAll('.lesson-audio')) {
    button.addEventListener('click', () => {
        if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
            lessonStatus.textContent = '当前浏览器无法语音播放，可以阅读下方步骤。';
            return;
        }
        const wasPlaying = activeLesson?.button === button;
        finishLesson();
        speechSynthesis.cancel();
        lessonStatus.textContent = '';
        if (wasPlaying) return;

        const lesson = button.closest('details');
        const title = lesson.querySelector('summary').textContent;
        const steps = Array.from(lesson.querySelectorAll('li'), (step, index) =>
            '第' + (index + 1) + '步，' + step.textContent
        );
        const audio = new SpeechSynthesisUtterance([title, ...steps].join('。 '));
        audio.lang = 'zh-CN';
        audio.rate = 0.82;
        const chineseVoice = speechSynthesis.getVoices().find(voice => /^zh[-_]CN$/i.test(voice.lang));
        if (chineseVoice) audio.voice = chineseVoice;
        activeLesson = {button, audio};
        button.textContent = '■ 停止播放';
        audio.onend = () => {
            if (activeLesson?.audio === audio) finishLesson();
        };
        audio.onerror = () => {
            if (activeLesson?.audio !== audio) return;
            finishLesson();
            lessonStatus.textContent = '语音暂时无法播放，可以继续阅读本课步骤。';
        };
        speechSynthesis.speak(audio);
    });
    const lesson = button.closest('details');
    lesson.addEventListener('toggle', () => {
        if (!lesson.open && activeLesson?.button === button) {
            finishLesson();
            speechSynthesis.cancel();
        }
    });
}
