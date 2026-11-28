(() => {
  'use strict';

  const {
    nouns,
    adjectives,
    verbs,
    expandedWords,
    loanKana: loanReadings,
  } = window.KANA_VOCABULARY;
  const asWord = ([kana, romaji, en, kind]) => ({ kana, romaji, en, kind });
  const allCurated = [...nouns, ...adjectives, ...verbs].map(asWord);
  const allExpanded = expandedWords.map(asWord);
  const allWords = [
    ...new Map([...allCurated, ...allExpanded].map((w) => [w.kana + '|' + w.en, w])).values(),
  ];
  // Entries with grammatical particles are phrases despite being stored as one record.
  const multiwordEntries = new Set([
    'となりのひと',
    'かみのけ',
    'こどものひ',
    'きせつのかわりめ',
    'てんのがわ',
    'ひのいり',
    'ひので',
    'むだにする',
  ]);
  const singleWords = allWords.filter((w) => !multiwordEntries.has(w.kana));
  const byKana = new Map([...allExpanded, ...allCurated].map((w) => [w.kana, w]));
  const expandedByKind = (kind) => allExpanded.filter((w) => w.kind === kind);
  // Destination templates use places a person can naturally visit.
  const destinationKana = new Set(
    `
      こうえん どうぶつえん しょくぶつえん すいぞくかん はたけ たんぼ のうじょう ぼくじょう おんしつ まち とし むら くに ふるさと えき くうこう
      りょかん ほてる みんしゅく がっこう しょうがっこう ちゅうがっこう こうこう だいがく だいがくいん びじゅつかん はくぶつかん としょかん
      げきじょう えいがかん すたじお みせ しょうてん しょうてんがい すーぱー こんびに でぱーと いちば やおや にくや さかなや ぱんや ほんや
      くすりや はなや ふくや でんきや くつや れすとらん しょくどう きっさてん かふぇ いざかや そばや らーめんや すしや ぎんこう ゆうびんきょく
      やくしょ しやくしょ くやくしょ けいさつしょ こうばん しょうぼうしょ びょういん しんりょうじょ やっきょく こうみんかん じんじゃ おてら
      きょうかい ぼち ひろば ゆうえんち ぷーる すきーじょう すたじあむ たいいくかん ぶどうかん じむ おふぃす ほんしゃ してん えいぎょうしょ
      こうじょう けんきゅうじょ いえ まんしょん あぱーと だんち しぇあはうす べっそう やど げすとはうす おんせん せんとう ふろや びよういん
      とこや くりーにんぐや みなと ばすてい かいがん かわべ やまみち もり こうげん へいや しつげん どうくつ いずみ みずべ ふもと さんちょう
    `
      .trim()
      .split(/\s+/),
  );
  const commonPlaces = expandedByKind('place').filter(
    (w) => w.kana.length <= 7 && destinationKana.has(w.kana),
  );
  const nonEdible = new Set(
    `
      のみもの おちゃ りょくちゃ こうちゃ むぎちゃ こーひー じゅーす みず おゆ たんさんすい にほんしゅ びーる わいん ういすきー みるく こおり
      あじ かおり におい しょっかん ざいりょう しょくざい しょくひん しょくりょうひん す しお さとう しょうゆ みそ あぶら ごまあぶら こしょう
      からし わさび そーす けちゃっぷ まよねーず
    `
      .trim()
      .split(/\s+/),
  );
  const commonFoods = expandedByKind('food').filter(
    (w) => w.kana.length <= 7 && !nonEdible.has(w.kana),
  );
  const commonObjects = expandedByKind('object').filter((w) => w.kana.length <= 7);
  const simpleNouns = [...commonPlaces, ...commonFoods, ...commonObjects];
  const W = (k) => {
    const word = byKana.get(k);
    if (!word) throw Error('Missing word: ' + k);
    return word;
  };
  const T = (kana, romaji, en) => ({ kana, romaji, en });
  const particles = {
    ga: T('が', 'ga', ''),
    wa: T('は', 'wa', ''),
    no: T('の', 'no', ''),
    o: T('を', 'o', ''),
    e: T('へ', 'e', ''),
    desu: T('です', 'desu', ''),
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pool = (s) => s.trim().split(/\s+/).map(W);
  const objectNouns = pool(`
      ほん かばん くるま いえ へや とけい でんわ しゃしん かさ くつ ふく ぺん えんぴつ ちず きっぷ てがみ つくえ いす まど じしょ たべもの
      おみやげ おべんとう
  `);
  const livingNouns = pool('いぬ ねこ とり うさぎ こども ともだち ひと くま さる りす');
  const foodNouns = pool(`
      りんご ばなな みかん いちご ぱん すし らーめん おにぎり けーき おかし おべんとう
  `);
  const placeNouns = pool(`
      こうえん がっこう としょかん えき みせ れすとらん ほてる びょういん まち にわ いえ
  `);
  const possessor = pool('ともだち せんせい がくせい おかあさん おとうさん こども かぞく');
  const possession = pool('ほん かばん くるま いえ へや とけい でんわ かぎ しゃしん ぼうし');
  const actionPairs = [
    ['いぬ', 'はしる'],
    ['いぬ', 'ねる'],
    ['ねこ', 'ねる'],
    ['ねこ', 'あそぶ'],
    ['とり', 'とぶ'],
    ['とり', 'うたう'],
    ['こども', 'あそぶ'],
    ['こども', 'わらう'],
    ['ともだち', 'くる'],
    ['ともだち', 'まつ'],
    ['せんせい', 'はなす'],
    ['せんせい', 'かく'],
    ['がくせい', 'よむ'],
    ['がくせい', 'べんきょうする'],
    ['おかあさん', 'りょうりする'],
    ['おとうさん', 'はたらく'],
    ['ひと', 'あるく'],
  ].map(([a, b]) => [W(a), W(b)]);
  const objectPairs = [
    ['みず', 'のむ'],
    ['おちゃ', 'のむ'],
    ['こーひー', 'のむ'],
    ['ほん', 'よむ'],
    ['てがみ', 'かく'],
    ['えいが', 'みる'],
    ['おんがく', 'きく'],
    ['ごはん', 'たべる'],
    ['すし', 'たべる'],
    ['ぱん', 'たべる'],
    ['りんご', 'たべる'],
    ['しゃしん', 'みる'],
    ['ふく', 'かう'],
    ['かぎ', 'さがす'],
    ['じしょ', 'つかう'],
    ['うた', 'うたう'],
    ['やさい', 'あらう'],
    ['かさ', 'もつ'],
  ].map(([a, b]) => [W(a), W(b)]);
  const adjectivePairs = [
    [pool('おおきい ちいさい あたらしい ふるい たかい やすい'), objectNouns],
    [pool('おもい かるい'), pool('かばん ほん くるま つくえ いす')],
    [pool('かわいい ちいさい おおきい'), livingNouns],
    [pool('つよい'), pool('いぬ くま ひと')],
    [pool('やさしい'), pool('ともだち ひと こども せんせい おかあさん おとうさん')],
    [pool('おいしい やすい'), foodNouns],
    [pool('あまい'), pool('りんご ばなな みかん いちご けーき おかし')],
    [pool('からい'), pool('らーめん')],
    [pool('ひろい せまい ちかい とおい あたらしい ふるい'), placeNouns],
    [
      pool('おもしろい むずかしい やさしい ふるい あたらしい'),
      pool('ほん えいが ことば にほんご ものがたり'),
    ],
  ];
  const adjectiveCombinations = adjectivePairs.flatMap(([adjs, ns]) =>
    adjs.flatMap((a) => ns.map((n) => [a, n])),
  );
  const weatherPairs = [
    ['きょう', 'あつい'],
    ['きょう', 'さむい'],
    ['きょう', 'あたたかい'],
    ['きょう', 'すずしい'],
    ['あした', 'あつい'],
    ['あした', 'さむい'],
    ['そら', 'あかるい'],
    ['よる', 'くらい'],
  ].map(([a, b]) => [W(a), W(b)]);
  const degrees = [
    T('とても', 'totemo', 'very'),
    T('すこし', 'sukoshi', 'a little'),
    T('ちょっと', 'chotto', 'a bit'),
  ];
  function make(parts, en) {
    return {
      parts,
      kana: parts.map((p) => p.kana).join(''),
      romaji: parts.map((p) => p.romaji).join(' '),
      en,
    };
  }
  const thirdPerson = (verb) =>
    verb === 'study'
      ? 'studies'
      : verb.endsWith('ch') || verb.endsWith('s')
        ? verb + 'es'
        : verb + 's';
  function makePhrase(length) {
    if (length === 1) {
      const w = pick(singleWords);
      return make([w], w.en);
    }
    if (length === 2) {
      if (Math.random() < 0.32) {
        const [a, n] = pick(adjectiveCombinations);
        return make([a, n], `${a.en.split(' or ')[0]} ${n.en}`);
      }
      if (Math.random() < 0.52) {
        const n = pick(commonFoods),
          a = W('おいしい');
        return make([a, n], `delicious ${n.en}`);
      }
      const n = pick(simpleNouns);
      return make([n, particles.desu], `${n.en} (polite statement)`);
    }
    if (length === 3) {
      const type = Math.floor(Math.random() * 5);
      if (type === 0) {
        const [s, v] = pick(actionPairs);
        return make([s, particles.ga, v], `The ${s.en} ${thirdPerson(v.en)}.`);
      }
      if (type === 1) {
        const [o, v] = pick(objectPairs);
        return make([o, particles.o, v], `${v.en} ${o.en}`);
      }
      if (type === 2) {
        const owner = pick(possessor),
          thing = pick(possession);
        return make([owner, particles.no, thing], `${owner.en}'s ${thing.en}`);
      }
      if (type === 3) {
        const place = pick(commonPlaces);
        return make([place, particles.e, W('いく')], `go to ${place.en}`);
      }
      const food = pick(commonFoods);
      return make([food, particles.o, W('たべる')], `eat ${food.en}`);
    }
    const type = Math.floor(Math.random() * 5);
    if (type === 0) {
      const [s, v] = pick(actionPairs),
        a = pick(
          pool(
            s.kana === 'とり'
              ? 'ちいさい おおきい'
              : s.kana === 'ねこ' || s.kana === 'いぬ'
                ? 'ちいさい おおきい かわいい'
                : 'やさしい いそがしい',
          ),
        );
      return make([a, s, particles.ga, v], `The ${a.en} ${s.en} ${thirdPerson(v.en)}.`);
    }
    if (type === 1) {
      const [s, a] = pick(weatherPairs),
        d = pick(degrees);
      return make(
        [s, particles.wa, d, a],
        `${s.en[0].toUpperCase() + s.en.slice(1)} is ${d.en} ${a.en}.`,
      );
    }
    if (type === 2) {
      const owner = pick(possessor),
        thing = pick(possession);
      return make([owner, particles.no, thing, particles.desu], `It's ${owner.en}'s ${thing.en}.`);
    }
    if (type === 3) {
      const food = pick(commonFoods);
      return make([W('おいしい'), food, particles.o, W('たべる')], `eat delicious ${food.en}`);
    }
    const place = pick(commonPlaces),
      time = pick(pool('きょう あした'));
    return make([time, place, particles.e, W('いく')], `go to ${place.en} ${time.en}`);
  }
  // The natural mixed form uses katakana for common loanwords.
  const loanKana = new Set(loanReadings);
  const toKata = (s) =>
    s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
  const toHira = (s) =>
    s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const naturalPart = (p) => (p.foreign || loanKana.has(p.kana) ? toKata(p.kana) : p.kana);
  const displayPart = (part) =>
    state.script === 'hira'
      ? toHira(part.kana)
      : state.script === 'kata'
        ? toKata(part.kana)
        : naturalPart(part);
  const kanaReadings = new Map(
    `
      あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko さ:sa し:shi す:su せ:se そ:so た:ta
      ち:chi つ:tsu て:te と:to な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho ま:ma
      み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo ら:ra り:ri る:ru れ:re ろ:ro わ:wa ゐ:wi ゑ:we
      を:wo ん:n が:ga ぎ:gi ぐ:gu げ:ge ご:go ざ:za じ:ji ず:zu ぜ:ze ぞ:zo だ:da ぢ:ji づ:zu
      で:de ど:do ば:ba び:bi ぶ:bu べ:be ぼ:bo ぱ:pa ぴ:pi ぷ:pu ぺ:pe ぽ:po ゔ:vu ぁ:a ぃ:i ぅ:u
      ぇ:e ぉ:o きゃ:kya きゅ:kyu きょ:kyo しゃ:sha しゅ:shu しょ:sho ちゃ:cha ちゅ:chu ちょ:cho
      にゃ:nya にゅ:nyu にょ:nyo ひゃ:hya ひゅ:hyu ひょ:hyo みゃ:mya みゅ:myu みょ:myo りゃ:rya りゅ:ryu
      りょ:ryo ぎゃ:gya ぎゅ:gyu ぎょ:gyo じゃ:ja じゅ:ju じょ:jo ぢゃ:ja ぢゅ:ju ぢょ:jo びゃ:bya
      びゅ:byu びょ:byo ぴゃ:pya ぴゅ:pyu ぴょ:pyo ふぁ:fa ふぃ:fi ふぇ:fe ふぉ:fo ふゅ:fyu うぃ:wi
      うぇ:we うぉ:wo てぃ:ti でぃ:di とぅ:tu どぅ:du しぇ:she じぇ:je ちぇ:che つぁ:tsa つぃ:tsi つぇ:tse
      つぉ:tso いぇ:ye ゔぁ:va ゔぃ:vi ゔぇ:ve ゔぉ:vo ゔゅ:vyu
    `
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(':')),
  );
  const foreignSegments = new Set(
    `
      ゔ ふぁ ふぃ ふぇ ふぉ ふゅ うぃ うぇ うぉ てぃ でぃ とぅ どぅ しぇ じぇ ちぇ つぁ つぃ つぇ つぉ いぇ ゔぁ ゔぃ ゔぇ ゔぉ ゔゅ
    `
      .trim()
      .split(/\s+/),
  );
  const kanaSegments = [...kanaReadings]
    .filter(([kana]) => !('ぁぃぅぇぉゐゑ'.includes(kana) && kana.length === 1))
    .map(([kana, romaji]) => ({ kana, romaji, en: '', foreign: foreignSegments.has(kana) }));
  const makeSegment = () => make([pick(kanaSegments)], '');
  const smallKana = /[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/;
  function kanaGroups(text) {
    const chars = Array.from(text),
      groups = [];
    for (let i = 0; i < chars.length; i++) {
      let group = chars[i];
      if ((group === 'っ' || group === 'ッ') && i + 1 < chars.length) group += chars[++i];
      if (i + 1 < chars.length && smallKana.test(chars[i + 1])) group += chars[++i];
      while (i + 1 < chars.length && chars[i + 1] === 'ー') group += chars[++i];
      groups.push(group);
    }
    return groups;
  }
  function readingFor(group, part) {
    if (part.kana.length === 1 && ['は', 'へ', 'を'].includes(part.kana)) return part.romaji;
    let base = toHira(group),
      doubled = false;
    if (base.startsWith('っ')) {
      doubled = true;
      base = base.slice(1);
    }
    const longCount = (base.match(/ー/g) || []).length;
    base = base.replace(/ー/g, '');
    let reading =
      kanaReadings.get(base) ||
      Array.from(base)
        .map((c) => kanaReadings.get(c) || c)
        .join('');
    if (doubled) reading = (reading[0] || '') + reading;
    for (let i = 0; i < longCount; i++)
      reading += (reading.match(/[aeiou](?!.*[aeiou])/) || [''])[0];
    return reading || 'tsu';
  }
  function clearSegment() {
    prompt.classList.remove('has-active');
    prompt.querySelectorAll('.kana-unit.active').forEach((unit) => unit.classList.remove('active'));
    $('segmentHint').textContent = '';
  }
  function renderPrompt(item) {
    prompt.replaceChildren();
    $('segmentHint').textContent = '';
    for (const part of item.parts) {
      const wrapper = document.createElement('span');
      wrapper.className = 'phrase-part';
      for (const group of kanaGroups(displayPart(part))) {
        const unit = document.createElement('span');
        unit.className = 'kana-unit';
        unit.textContent = group;
        unit.tabIndex = 0;
        unit.setAttribute('aria-label', 'Kana ' + group);
        const show = () => {
          if (state.revealed) return;
          clearSegment();
          unit.classList.add('active');
          prompt.classList.add('has-active');
          $('segmentHint').textContent = readingFor(group, part);
        };
        const hide = () => {
          if (unit.classList.contains('active')) clearSegment();
        };
        unit.addEventListener('pointerenter', show);
        unit.addEventListener('pointerleave', hide);
        unit.addEventListener('focus', show);
        unit.addEventListener('blur', hide);
        wrapper.append(unit);
      }
      prompt.append(wrapper);
    }
  }
  const normalize = (s) =>
    s
      .toLowerCase()
      .replace(/ā/g, 'aa')
      .replace(/ī/g, 'ii')
      .replace(/ū/g, 'uu')
      .replace(/ē/g, 'ee')
      .replace(/ō/g, 'ou')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z]/g, '')
      .replace(/oo/g, 'ou')
      .replace(/ei/g, 'ee');
  const accepted = (s) => {
    let n = normalize(s);
    return n
      .replace(/shi/g, 'si')
      .replace(/chi/g, 'ti')
      .replace(/tsu/g, 'tu')
      .replace(/fu/g, 'hu')
      .replace(/ji/g, 'zi')
      .replace(/sha/g, 'sya')
      .replace(/shu/g, 'syu')
      .replace(/sho/g, 'syo')
      .replace(/cha/g, 'tya')
      .replace(/chu/g, 'tyu')
      .replace(/cho/g, 'tyo');
  };
  const state = {
    mode: 'words',
    length: 1,
    script: 'natural',
    font: 'sans',
    spacing: 'optional',
    advance: 'manual',
    chart: 'hira',
    score: 0,
    current: null,
    revealed: false,
    lastKana: '',
    timer: null,
  };
  const $ = (id) => document.getElementById(id);
  const prompt = $('prompt'),
    hint = $('hint'),
    answer = $('answer');
  const dialogs = ['settings', 'chart', 'help'];
  const anyDialogOpen = () => dialogs.some((name) => !$(name + 'Scrim').hidden);
  function save() {
    try {
      localStorage.setItem(
        'kanaPracticeSettings',
        JSON.stringify({
          mode: state.mode,
          length: state.length,
          script: state.script,
          font: state.font,
          spacing: state.spacing,
          advance: state.advance,
          palette: 'monochrome',
          theme: document.body.classList.contains('light'),
        }),
      );
    } catch {}
  }
  try {
    const stored = JSON.parse(
      localStorage.getItem('kanaPracticeSettings') ||
        localStorage.getItem('kanaGardenSettings') ||
        '{}',
    );
    if (['words', 'segment'].includes(stored.mode)) state.mode = stored.mode;
    if ([1, 2, 3, 4].includes(stored.length)) state.length = stored.length;
    if (['natural', 'hira', 'kata'].includes(stored.script)) state.script = stored.script;
    if (['sans', 'serif'].includes(stored.font)) state.font = stored.font;
    if (['optional', 'required'].includes(stored.spacing)) state.spacing = stored.spacing;
    if (['manual', 'auto'].includes(stored.advance)) state.advance = stored.advance;
    if (stored.palette === 'monochrome' && typeof stored.theme === 'boolean')
      document.body.classList.toggle('light', stored.theme);
  } catch {}
  document.body.classList.toggle('serif-kana', state.font === 'serif');
  $('score').textContent = state.score;
  function next() {
    clearTimeout(state.timer);
    let candidate;
    let tries = 0;
    do {
      candidate = state.mode === 'segment' ? makeSegment() : makePhrase(state.length);
    } while (candidate.kana === state.lastKana && ++tries < 10);
    state.current = candidate;
    state.lastKana = candidate.kana;
    state.revealed = false;
    renderPrompt(candidate);
    prompt.className =
      'prompt' +
      (state.mode === 'segment'
        ? ' single-segment'
        : candidate.kana.length > 13
          ? ' very-long'
          : candidate.kana.length > 8
            ? ' long'
            : '');
    hint.textContent = '';
    answer.value = '';
    answer.readOnly = false;
    if (!anyDialogOpen()) answer.focus();
  }
  function reveal() {
    clearSegment();
    state.revealed = true;
    answer.readOnly = true;
    prompt.classList.add('solved');
    const roman = document.createElement('strong'),
      meaning = document.createElement('span');
    roman.textContent = state.current.romaji;
    meaning.className = 'meaning';
    meaning.textContent = state.current.en;
    hint.replaceChildren(roman);
    if (state.current.en) hint.append(document.createElement('br'), meaning);
    state.score++;
    $('score').textContent = state.score;
    if (state.advance === 'auto') state.timer = setTimeout(next, 600);
  }
  function isCorrectAnswer(value) {
    if (state.spacing === 'required') {
      const entered = value.trim().split(/\s+/);
      return (
        entered.length === state.current.parts.length &&
        entered.every((part, i) => accepted(part) === accepted(state.current.parts[i].romaji))
      );
    }
    return accepted(value) === accepted(state.current.romaji);
  }
  answer.addEventListener('input', (e) => {
    if (state.revealed || e.isComposing) return;
    if (isCorrectAnswer(answer.value)) reveal();
  });
  document.addEventListener('keydown', (e) => {
    if (
      !anyDialogOpen() &&
      !state.revealed &&
      document.activeElement !== answer &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !e.isComposing
    ) {
      const printable = e.key.length === 1;
      if (printable || e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        answer.focus({ preventScroll: true });
        let start = answer.selectionStart ?? answer.value.length;
        let end = answer.selectionEnd ?? answer.value.length;
        if (e.key === 'Backspace' && start === end) start = Math.max(0, start - 1);
        if (e.key === 'Delete' && start === end) end = Math.min(answer.value.length, end + 1);
        answer.setRangeText(printable ? e.key : '', start, end, 'end');
        answer.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
    }
    if (e.key === 'Enter' && state.revealed && !anyDialogOpen()) {
      e.preventDefault();
      next();
    }
    if (e.key === 'Escape') {
      if (anyDialogOpen()) {
        closeDialogs();
      } else {
        next();
      }
    }
  });
  const optionGroups = [
    [
      'modeOptions',
      'mode',
      [
        ['words', 'Words & phrases'],
        ['segment', 'Kana'],
      ],
    ],
    [
      'lengthOptions',
      'length',
      [
        [1, '1'],
        [2, '2'],
        [3, '3'],
        [4, '4'],
      ],
    ],
    [
      'scriptOptions',
      'script',
      [
        ['natural', 'Natural'],
        ['hira', 'Hiragana'],
        ['kata', 'Katakana'],
      ],
    ],
    [
      'fontOptions',
      'font',
      [
        ['sans', 'Noto Sans'],
        ['serif', 'Noto Serif'],
      ],
    ],
    [
      'spacingOptions',
      'spacing',
      [
        ['optional', 'Optional'],
        ['required', 'Required'],
      ],
    ],
    [
      'advanceOptions',
      'advance',
      [
        ['manual', 'Manual'],
        ['auto', 'Automatic'],
      ],
    ],
    [
      'chartOptions',
      'chart',
      [
        ['hira', 'Hiragana'],
        ['kata', 'Katakana'],
      ],
    ],
  ];
  function renderOptions() {
    for (const [container, key, opts] of optionGroups) {
      $(container).innerHTML = '';
      for (const [value, label] of opts) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'segment';
        b.textContent = label;
        b.setAttribute('aria-pressed', String(state[key] === value));
        b.addEventListener('click', () => {
          state[key] = value;
          if (key === 'font') document.body.classList.toggle('serif-kana', value === 'serif');
          renderOptions();
          $(container).querySelector('[aria-pressed="true"]').focus();
          save();
          if (key === 'mode' || key === 'length' || key === 'script') next();
          if (key === 'chart') renderChart();
          if (key === 'spacing' && !state.revealed && isCorrectAnswer(answer.value)) reveal();
        });
        $(container).append(b);
      }
    }
    $('lengthSetting').hidden = state.mode === 'segment';
    $('spacingSetting').hidden = state.mode === 'segment';
  }
  const baseRows = [
    'あいうえお',
    'かきくけこ',
    'さしすせそ',
    'たちつてと',
    'なにぬねの',
    'はひふへほ',
    'まみむめも',
    'や ゆ よ',
    'らりるれろ',
    'わ ん を',
  ];
  const voicedRows = ['がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'];
  const rowRomaji = [
    ['a', 'i', 'u', 'e', 'o'],
    ['ka', 'ki', 'ku', 'ke', 'ko'],
    ['sa', 'shi', 'su', 'se', 'so'],
    ['ta', 'chi', 'tsu', 'te', 'to'],
    ['na', 'ni', 'nu', 'ne', 'no'],
    ['ha', 'hi', 'fu', 'he', 'ho'],
    ['ma', 'mi', 'mu', 'me', 'mo'],
    ['ya', '', 'yu', '', 'yo'],
    ['ra', 'ri', 'ru', 're', 'ro'],
    ['wa', '', 'n', '', 'wo'],
    ['ga', 'gi', 'gu', 'ge', 'go'],
    ['za', 'ji', 'zu', 'ze', 'zo'],
    ['da', 'ji', 'zu', 'de', 'do'],
    ['ba', 'bi', 'bu', 'be', 'bo'],
    ['pa', 'pi', 'pu', 'pe', 'po'],
  ];
  const combos = [
    ['きゃ', 'kya'],
    ['きゅ', 'kyu'],
    ['きょ', 'kyo'],
    ['しゃ', 'sha'],
    ['しゅ', 'shu'],
    ['しょ', 'sho'],
    ['ちゃ', 'cha'],
    ['ちゅ', 'chu'],
    ['ちょ', 'cho'],
    ['にゃ', 'nya'],
    ['にゅ', 'nyu'],
    ['にょ', 'nyo'],
    ['ひゃ', 'hya'],
    ['ひゅ', 'hyu'],
    ['ひょ', 'hyo'],
    ['みゃ', 'mya'],
    ['みゅ', 'myu'],
    ['みょ', 'myo'],
    ['りゃ', 'rya'],
    ['りゅ', 'ryu'],
    ['りょ', 'ryo'],
    ['ぎゃ', 'gya'],
    ['ぎゅ', 'gyu'],
    ['ぎょ', 'gyo'],
    ['じゃ', 'ja'],
    ['じゅ', 'ju'],
    ['じょ', 'jo'],
    ['びゃ', 'bya'],
    ['びゅ', 'byu'],
    ['びょ', 'byo'],
    ['ぴゃ', 'pya'],
    ['ぴゅ', 'pyu'],
    ['ぴょ', 'pyo'],
  ];
  function renderChart() {
    const content = $('chartContent');
    content.innerHTML = '';
    const mk = (tag, cls, text) => {
      const e = document.createElement(tag);
      e.className = cls;
      e.textContent = text;
      return e;
    };
    const section = mk('div', 'chart-section', '');
    section.append(mk('h3', '', 'Basic kana'));
    const head = mk('div', 'chart-head', '');
    for (const x of ['a', 'i', 'u', 'e', 'o']) head.append(mk('span', '', x));
    section.append(head);
    const grid = mk('div', 'chart', '');
    [...baseRows, ...voicedRows].forEach((row, ri) => {
      Array.from(row.padEnd(5, ' '))
        .slice(0, 5)
        .forEach((char, ci) => {
          const cell = mk('div', 'chart-cell' + (char === ' ' ? ' empty' : ''), '');
          if (char !== ' ') {
            cell.append(
              mk('span', 'jp', state.chart === 'kata' ? toKata(char) : char),
              mk('span', 'latin', rowRomaji[ri][ci]),
            );
          }
          grid.append(cell);
        });
    });
    section.append(grid);
    content.append(section);
    const section2 = mk('div', 'chart-section', '');
    section2.append(mk('h3', '', 'Combinations'));
    const grid2 = mk('div', 'chart', '');
    for (const [kana, romaji] of combos) {
      const cell = mk('div', 'chart-cell', '');
      cell.append(
        mk('span', 'jp', state.chart === 'kata' ? toKata(kana) : kana),
        mk('span', 'latin', romaji),
      );
      grid2.append(cell);
    }
    section2.append(grid2);
    content.append(section2);
  }
  function closeDialogs() {
    for (const name of dialogs) {
      $(name + 'Scrim').hidden = true;
      $(name + 'Button').setAttribute('aria-expanded', 'false');
    }
    answer.focus();
  }
  function openDialog(which) {
    closeDialogs();
    $(which + 'Scrim').hidden = false;
    $(which + 'Button').setAttribute('aria-expanded', 'true');
    $(which + 'Scrim')
      .querySelector('.close')
      .focus();
  }
  for (const name of dialogs) $(name + 'Button').addEventListener('click', () => openDialog(name));
  for (const scrim of dialogs.map((name) => $(name + 'Scrim'))) {
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim || e.target.closest('.close')) closeDialogs();
    });
  }
  $('themeButton').addEventListener('click', () => {
    document.body.classList.toggle('light');
    save();
  });
  renderOptions();
  renderChart();
  next();
})();
