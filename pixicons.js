// Pixscope のドット絵アイコン
// 画面の中の絵文字を見つけて、同じ意味のドット絵アイコンに置きかえる
(function () {
  'use strict';
  const PAL = {
    O: '#4a3328', W: '#fffcf0', C: '#f4e8ce', Y: '#f6ce52', y: '#d6aa54',
    R: '#d66050', r: '#f09682', G: '#78a85a', g: '#aace78', B: '#6e96d2', b: '#aac8ec',
    N: '#966842', n: '#c49668', K: '#9696a0', k: '#d2d2d8', P: '#f0aab4', V: '#9678be',
  };
  const I = {
    inbox: [
      '....OO....', '....YY....', '....YY....', '..OOYYOO..', '...OYYO...',
      'O...OO...O', 'OC......CO', 'OCCOOOOCCO', 'OCCCCCCCCO', 'OOOOOOOOOO'],
    outbox: [
      '....OO....', '...OYYO...', '..OOYYOO..', '....YY....', '....YY....',
      'O...OO...O', 'OC......CO', 'OCCOOOOCCO', 'OCCCCCCCCO', 'OOOOOOOOOO'],
    gear: [
      '...O..O...', '..OKOOKO..', '.OKKKKKKO.', 'OKKKOOKKKO', '.OKO..OKO.',
      '.OKO..OKO.', 'OKKKOOKKKO', '.OKKKKKKO.', '..OKOOKO..', '...O..O...'],
    clock: [
      '..OOOOOO..', '.OWWWWWWO.', 'OWWWOWWWWO', 'OWWWOWWWWO', 'OWWWOWWWWO',
      'OWWWOOOWWO', 'OWWWWWWWWO', 'OWWWWWWWWO', '.OWWWWWWO.', '..OOOOOO..'],
    memo: [
      '.OOOOOOO..', '.OWWWWWO..', '.OWOOOWO..', '.OWWWWWOOO', '.OWOOOOYYO',
      '.OWWWOYYO.', '.OWOOYYOO.', '.OWWOOOWO.', '.OWWWWWWO.', '.OOOOOOOO.'],
    page: [
      '.OOOOOO...', '.OWWWWOO..', '.OWWWWOWO.', '.OWWWWOOO.', '.OWOOOOWO.',
      '.OWWWWWWO.', '.OWOOOOWO.', '.OWWWWWWO.', '.OWWWWWWO.', '.OOOOOOOO.'],
    sparkle: [
      '....O.....', '....Y.....', '...OYO....', 'OYYYWYYYO.', '...OYO..O.',
      '....Y..OYO', '....O...O.', '..........', '..........', '..........'],
    key: [
      '..........', '.OOOO.....', 'OYYYYO....', 'OYOOYOOOOO', 'OYOOYYYYYO',
      'OYYYYOOYOY', '.OOOO..O.O', '..........', '..........', '..........'],
    eyes: [
      '..........', '.OOO..OOO.', 'OWWWOOWWWO', 'OWOOWOWOOW', 'OWOOWOWOOW',
      'OWWWOOWWWO', '.OOO..OOO.', '..........', '..........', '..........'],
    owl: [
      '.O......O.', '.OOOOOOOO.', 'ONNNNNNNNO', 'OWWONNOWWO', 'OWOONNOOWO',
      'ONNNYYNNNO', 'ONnnnnnnNO', 'ONnNnnNnNO', '.ONnnnnNO.', '..OYOOYO..'],
    target: [
      '..OOOOOO..', '.ORRRRRRO.', 'ORRWWWWRRO', 'ORWWRRWWRO', 'ORWRRRRWRO',
      'ORWRRRRWRO', 'ORWWRRWWRO', 'ORRWWWWRRO', '.ORRRRRRO.', '..OOOOOO..'],
    house: [
      '....OO....', '...ORRO...', '..ORRRRO..', '.ORRRRRRO.', 'OOOOOOOOOO',
      '.OCCCCCCO.', '.OCbbCNNO.', '.OCbbCNNO.', '.OCCCCNNO.', '.OOOOOOOO.'],
    globe: [
      '..OOOOOO..', '.ObGGbbbO.', 'ObGGGGbbbO', 'ObbGGbbGGO', 'ObbbGbGGGO',
      'ObbbbbGGbO', 'ObGbbbGbbO', 'ObGGbbbbbO', '.ObbbbbbO.', '..OOOOOO..'],
    search: [
      '.OOOO.....', 'ObbbbO....', 'ObWbbbO...', 'ObbbbbO...', 'ObbbbbO...',
      '.ObbbO....', '..OOOOO...', '......OO..', '.......OO.', '........OO'],
    cloud: [
      '..........', '...OOO....', '..OWWWOO..', '.OWWWWWWO.', 'OOWWWWWWWO',
      'OWWWWWWWWO', 'OWWWWWWkkO', '.OOOOOOOO.', '..........', '..........'],
    sync: [
      '..OOOOO...', '.OB....O..', 'OB.....OOO', 'O.....OBBO', 'O......OO.',
      '.OO......O', 'OBBO.....O', 'OOO.....BO', '..O....BO.', '...OOOOO..'],
    box: [
      '..OOOOOO..', '.OnnNNnnO.', 'OnnnNNnnnO', 'OOOOOOOOOO', 'OnnnNNnnnO',
      'OnnnNNnnnO', 'OnnnnnnnnO', 'OnnnnnnnnO', 'OnnnnnnnnO', 'OOOOOOOOOO'],
    pin: [
      '...OOOO...', '..ORRRrO..', '..ORRRRO..', '...ORRO...', '..ORRRRO..',
      '.OOOOOOOO.', '....OO....', '....O.....', '....O.....', '....O.....'],
    tomato: [
      '....OO....', '..OOGGOO..', '.OGRGGRGO.', 'ORRRRRRRRO', 'ORrRRRRRRO',
      'ORrRRRRRRO', 'ORRRRRRRRO', 'ORRRRRRRRO', '.ORRRRRRO.', '..OOOOOO..'],
    floppy: [
      'OOOOOOOOO.', 'OBkkkkkBOO', 'OBkkkkkBBO', 'OBkkkkkBBO', 'OBBBBBBBBO',
      'OBWWWWWWBO', 'OBWOOOOWBO', 'OBWWWWWWBO', 'OBWWWWWWBO', 'OOOOOOOOOO'],
    books: [
      '..........', 'OOO.OOO...', 'ORO.OBOOOO', 'ORO.OBOGGO', 'OWO.OWOGGO',
      'ORO.OBOWWO', 'ORO.OBOGGO', 'ORO.OBOGGO', 'ORO.OBOGGO', 'OOOOOOOOOO'],
    notebook: [
      '.OOOOOOOO.', 'OyOYYYYYYO', '.OOYYYYYYO', 'OyOYWWWWYO', '.OOYYYYYYO',
      'OyOYYYYYYO', '.OOYYYYYYO', 'OyOYYYYYYO', '.OOYYYYYYO', '.OOOOOOOO.'],
    school: [
      '....OO....', '....OR....', '..OOOOOO..', '.ONNNNNNO.', 'OOOOOOOOOO',
      '.OCbCCbCO.', '.OCbCCbCO.', '.OCCNNCCO.', '.OCCNNCCO.', 'OOOOOOOOOO'],
    bookR: [
      '..OOOOOOO.', '.ORRRRRRO.', 'ORRWWWWRO.', 'ORRRRRRRO.', 'ORRRRRRRO.',
      'ORRRRRRRO.', 'ORRRRRRRO.', 'OWWWWWWWO.', 'OOOOOOOOO.', '..........'],
    bookG: [
      '..OOOOOOO.', '.OGGGGGGO.', 'OGGWWWWGO.', 'OGGGGGGGO.', 'OGGGGGGGO.',
      'OGGGGGGGO.', 'OGGGGGGGO.', 'OWWWWWWWO.', 'OOOOOOOOO.', '..........'],
    bookB: [
      '..OOOOOOO.', '.OBBBBBBO.', 'OBBWWWWBO.', 'OBBBBBBBO.', 'OBBBBBBBO.',
      'OBBBBBBBO.', 'OBBBBBBBO.', 'OWWWWWWWO.', 'OOOOOOOOO.', '..........'],
    bookY: [
      '..OOOOOOO.', '.OyyyyyyO.', 'OyyWWWWyO.', 'OyyyyyyyO.', 'OyyyyyyyO.',
      'OyyyyyyyO.', 'OyyyyyyyO.', 'OWWWWWWWO.', 'OOOOOOOOO.', '..........'],
    picture: [
      'OOOOOOOOOO', 'ObbbbbbbbO', 'ObbbbbYYbO', 'ObbbbbYYbO', 'ObbGbbbbbO',
      'ObGGGbbGbO', 'OGGGGGGGGO', 'OGGGGGGGGO', 'OOOOOOOOOO', '..........'],
    coin: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYyyyyYYO', 'OYyYYYYyYO', 'OYyYOOYyYO',
      'OYyYOOYyYO', 'OYyYYYYyYO', 'OYYyyyyYYO', '.OYYYYYYO.', '..OOOOOO..'],
    folder: [
      'OOOO......', 'OyyyO.....', 'OyyyyOOOOO', 'OYYYYYYYYO', 'OYYYYYYYYO',
      'OYYYYYYYYO', 'OYYYYYYYYO', 'OYYYYYYYYO', 'OyyyyyyyyO', 'OOOOOOOOOO'],
    alarm: [
      'OO......OO', 'ORO.OO.ORO', '.OOWWWWOO.', '.OWWOWWWO.', 'OWWWOWWWWO',
      'OWWWOOOWWO', 'OWWWWWWWWO', '.OWWWWWWO.', '..OOOOOO..', '.O......O.'],
    check: [
      'OOOOOOOOOO', 'OGGGGGGGGO', 'OGGGGGGWGO', 'OGGGGGWWGO', 'OGWGGWWGGO',
      'OGWWWWGGGO', 'OGGWWGGGGO', 'OGGGGGGGGO', 'OGGGGGGGGO', 'OOOOOOOOOO'],
    moon: [
      '...OOOO...', '..OYYO....', '.OYYO.....', 'OYYYO.....', 'OYYYO.....',
      'OYYYYO...O', 'OYYYYYOOYO', '.OYYYYYYO.', '..OYYYYO..', '...OOOO...'],
    calendar: [
      '.O....O...', 'OOOOOOOOOO', 'ORRRRRRRRO', 'OOOOOOOOOO', 'OWWWWWWWWO',
      'OWOWOWOWWO', 'OWWWWWWWWO', 'OWOWORWWWO', 'OWWWWWWWWO', 'OOOOOOOOOO'],
    stopwatch: [
      '...OOOO...', '....OO..O.', '..OOOOOO..', '.OWWOWWWO.', 'OWWWOWWWWO',
      'OWWWOWWWWO', 'OWWWWOWWWO', 'OWWWWWWWWO', '.OWWWWWWO.', '..OOOOOO..'],
    bag: [
      '...OOOO...', '..O....O..', '..O....O..', 'OOOOOOOOOO', 'OPPPPPPPPO',
      'OPPPPPPPPO', 'OPPPrrPPPO', 'OPPPPPPPPO', 'OPPPPPPPPO', 'OOOOOOOOOO'],
    pencil: [
      '.......OO.', '......ORRO', '.....OYOO.', '....OYYO..', '...OYYO...',
      '..OYYO....', '.OnYO.....', '.OnnO.....', 'OOO.......', '..........'],
    headphones: [
      '..OOOOOO..', '.OKKKKKKO.', 'OKO....OKO', 'OO......OO', 'OO......OO',
      'ORRO..ORRO', 'ORRO..ORRO', 'ORRO..ORRO', '.OO....OO.', '..........'],
    glasses: [
      '..........', '..........', '.OOO..OOO.', 'ObbbOObbbO', 'ObWbOObWbO', 'ObbbO.ObbbO'.replace('.', ''),
      '.OOO..OOO.', '..........', '..........', '..........'],
    cap: [
      '..........', '...OOOO...', '..OnnnnO..', '.OnnnnnnO.', 'OnnnnnnnnO',
      'OnnnnnnnnO', 'OOOOOOOOOO', 'ONNNNNNNNO', '..........', '..........'],
    yarn: [
      '..OOOOOO..', '.OyYYyyYO.', 'OyYyyYYyyO', 'OYyYYyyYYO', 'OyYyyYYyyO',
      'OYyYYyyYYO', 'OyYyyYYyyO', '.OYyYYyYO.', '..OOOOOOO.', '........OO'],
    rain: [
      '...OOO....', '..OkkkOO..', '.OkkkkkkO.', 'OkkkkkkkkO', '.OOOOOOOO.',
      '..B..B..B.', '.B..B..B..', '..........', '..B..B..B.', '.B..B..B..'],
    cup: [
      '..O..O....', '...O..O...', '..O..O....', 'OOOOOOOO..', 'OWnnnnnOOO',
      'OWnnnnnO.O', 'OWWWWWWOOO', 'OWWWWWWO..', '.OWWWWO...', '..OOOO....'],
    fire: [
      '....O.....', '...ORO....', '...ORO..O.', '..ORRRO.O.', '.ORRYRRRO.', 'ORRYYYRRO.',
      'ORYYWYYRO.', 'ORYWWWYRO.', '.ORYYYRO..', '..OOOOO...'],
    music: [
      '....OOOOOO', '....OBBBBO', '....OOOOOO', '....O....O', '....O....O',
      '....O....O', '.OOOO..OOO', 'OBBBO.OBBO', 'OBBBO.OBBO', '.OOO...OO.'],
    link: [
      '..........', '..OOO.....', '.OK.KO....', 'OK.OOKO...', 'OK.O.OKO..',
      '.OKO.O.KO.', '..OKOO.KO.', '...OK.KO..', '....OOO...', '..........'],
    sun: [
      '....Y.....', '.Y..Y..Y..', '..OOOOO...', '.OYYYYYO..', 'YOYYYYYOY.',
      '.OYYYYYO..', '..OOOOO...', '.Y..Y..Y..', '....Y.....', '..........'],
    tulip: [
      '..........', '.O.O.O....', '.OROROR...', '.ORRRRO...', '.ORRRRO...',
      '..ORRO....', '...OG..O..', '...OGOGO..', '...OGGO...', '...OGO....'],
    zzz: [
      'OOOO......', '...O......', '..O.......', '.O........', 'OOOO.OOO..',
      '.......O..', '......O...', '.....OOO..', '..........', '..........'],
    umbrella: [
      '....O.....', '..OOOOO...', '.OPPPPPPO.', 'OPPPPPPPPO', 'OOOOOOOOOO',
      '....O.....', '....O.....', '....O.....', '..O.O.....', '...O......'],
    star: [
      '....O.....', '...OYO....', '...OYO....', 'OOOOYOOOO.', '.OYYYYYO..',
      '..OYYYO...', '..OYOYO...', '.OYO.OYO..', '.OO...OO..', '..........'],
    trash: [
      '...OOOO...', 'OOOOOOOOOO', '.OkkkkkkO.', '.OkOkOkkO.', '.OkOkOkkO.',
      '.OkOkOkkO.', '.OkOkOkkO.', '.OkkkkkkO.', '..OOOOOO..', '..........'],
    mail: [
      '..........', 'OOOOOOOOOO', 'OOWWWWWWOO', 'OWOWWWWOWO', 'OWWOOOOWWO',
      'OWWWWWWWWO', 'OWWWWWWWWO', 'OOOOOOOOOO', '..........', '..........'],
    warn: [
      '....OO....', '...OYYO...', '...OYYO...', '..OYOOYO..', '..OYOOYO..',
      '.OYYOOYYO.', '.OYYYYYYO.', 'OYYYOOYYYO', 'OYYYYYYYYO', 'OOOOOOOOOO'],
    party: [
      '.Y....P...', '...B.....O', '.P....OOYO', '.....OYYO.', '..B.OYYO..',
      '...OYRYO..', '..OYYYYO..', '.OYRYYO...', 'OYYYOO....', 'OOOO......'],
    clip: [
      '...OOOO...', '..OK..KO..', '..OK..KO..', '..OKO.KO..', '..OKO.KO..',
      '..OKO.KO..', '..OKO.KO..', '..OK.OKO..', '...OKKO...', '....OO....'],
    leaf: [
      '......OOOO', '....OOGGGO', '...OGGGGGO', '..OGGGgGGO', '.OGGGgGGO.',
      '.OGGgGGGO.', '.OGgGGGO..', '.OgOOOO...', 'OO........', 'O.........'],
    pray: [
      '....OO....', '...OrrO...', '...OrrO...', '..OrrrrO..', '..OrrrrO..',
      '.OrrOOrrO.', '.OrrOOrrO.', 'OrrrOOrrrO', 'OOOOOOOOOO', '..........'],
    face1: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYOYYYYOYO', 'OYYYYYYYYO',
      'OPYYYYYYPO', 'OYYOYYOYYO', 'OYYYOOYYYO', '.OYYYYYYO.', '..OOOOOO..'],
    face2: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYOYYYYOYO', 'OYOYYYYOYO',
      'OYYYYYYYYO', 'OYYOYYOYYO', 'OYYYOOYYYO', '.OYYYYYYO.', '..OOOOOO..'],
    face3: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYOYYYYOYO', 'OYOYYYYOYO',
      'OYYYYYYYYO', 'OYYYYYYYYO', 'OYYOOOOYYO', '.OYYYYYYO.', '..OOOOOO..'],
    face4: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYOYYYYOYO', 'OYYOYYOYYO', 'OYOYYYYOYO',
      'OYYYYYYYYO', 'OYYYOOYYYO', 'OYYOYYOYYO', '.OYYYYYYO.', '..OOOOOO..'],
    face5: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYYYYYYYYO', 'OYOOYYOOYO',
      'OYYYYYYYYO', 'OYYYYYYYYO', 'OYYYOOYYYO', '.OYYYYYYO.', '..OOOOOO..'],
    mGreat: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYOYYYYOYO', 'OOYOYYOYOO',
      'OPYYYYYYPO', 'OYYOOOOYYO', 'OYYORROYYO', '.OYYOOYYO.', '..OOOOOO..'],
    mGood: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYYOYYOYYO', 'OYYOYYOYYO',
      'OPYYYYYYPO', 'OYOYYYYOYO', 'OYYOOOOYYO', '.OYYYYYYO.', '..OOOOOO..'],
    mOk: [
      '..OOOOOO..', '.OCCCCCCO.', 'OCCCCCCCCO', 'OCCOCCOCCO', 'OCCOCCOCCO',
      'OCCCCCCCCO', 'OCCCCCCCCO', 'OCCOOOOCCO', '.OCCCCCCO.', '..OOOOOO..'],
    mMeh: [
      '..OOOOOO..', '.ObbbbbbO.', 'ObbbbbbbbO', 'ObbObbObbO', 'ObbObbObbO',
      'ObbbbbbbbO', 'ObbbOObbbO', 'ObbObbObbO', '.ObbbbbbO.', '..OOOOOO..'],
    mSad: [
      '..OOOOOO..', '.OBBBBBBO.', 'OBBBBBBBBO', 'OBBOBBOBBO', 'OBBOBBOBBO',
      'OBWBBBBBBO', 'OBWBOOBBBO', 'OBBOBBOBBO', '.OBBBBBBO.', '..OOOOOO..'],
    bear: [
      '.OO....OO.', 'OnnOOOOnnO', 'OnnnnnnnnO', '.OnOnnOnO.', '.OnnCCnnO.',
      '.OnnnOnnO.', '..OOnnOO..', '.OnnRRnnO.', 'OnnnnnnnnO', '.OOOOOOOO.'],
    bulb: [
      '..OOOOOO..', '.OYYYYWYO.', 'OYYYYYYWYO', 'OYYYYYYYYO', 'OYYYYYYYYO',
      '.OYYYYYYO.', '..OYYYYO..', '..OkkkkO..', '..OKKKKO..', '...OOOO...'],
    film: [
      'OOOOOOOOOO', 'OKOKOKOKOO', 'OOOOOOOOOO', 'ObbbbbbbbO', 'ObbYbbbbbO',
      'ObYYYbbbbO', 'OOOOOOOOOO', 'OKOKOKOKOO', 'OOOOOOOOOO', '..........'],
    tv: [
      '..O....O..', '...O..O...', '....OO....', 'OOOOOOOOOO', 'ObbbbbbOKO',
      'ObbbbbbOkO', 'ObbbbbbOKO', 'OOOOOOOOOO', '.O......O.', '..........'],
    game: [
      '..........', '.OOOOOOOO.', 'OVVVVVVVVO', 'OVOVVVVRVO', 'OOOOVVRVRO',
      'OVOVVVVRVO', 'OVVVVVVVVO', '.OOO..OOO.', '..........', '..........'],
    openbook: [
      '..........', 'OOOO..OOOO', 'OWWWOOWWWO', 'OWkkOOkkWO', 'OWWWOOWWWO',
      'OWkkOOkkWO', 'OWWWOOWWWO', 'OOOOOOOOOO', '....OO....', '..........'],
    cake: [
      '....Y.....', '....R.....', '....O.....', '.OOOOOOOO.', 'OWWPWWPWWO',
      'OPPPPPPPPO', 'OWWWWWWWWO', 'OnnnnnnnnO', 'OOOOOOOOOO', '..........'],
    scissors: [
      'OO.....OO.', 'OWO...OWO.', '.OWO.OWO..', '..OWOWO...', '...OKO....',
      '..OOKOO...', '.OKO.OKO..', 'ORRO.ORRO.', 'ORRO.ORRO.', '.OO...OO..'],
    ff: [
      '..........', 'O...O.....', 'OO..OO....', 'OBO.OBO...', 'OBBOOBBO..',
      'OBBOOBBO..', 'OBO.OBO...', 'OO..OO....', 'O...O.....', '..........'],
    sad: [
      '..OOOOOO..', '.OYYYYYYO.', 'OYYYYYYYYO', 'OYOYYYYOYO', 'OBOYYYYOYO',
      'OBYYYYYYYO', 'OYYYOOYYYO', 'OYYOYYOYYO', '.OYYYYYYO.', '..OOOOOO..'],
  };
  // 絵文字 → アイコン
  const MAP = {
    '📥': 'inbox', '📤': 'outbox', '⚙': 'gear', '🕘': 'clock', '📝': 'memo', '🗒': 'memo', '📄': 'page',
    '✨': 'sparkle', '🔑': 'key', '👀': 'eyes', '🦉': 'owl', '🎯': 'target', '🏠': 'house', '🌏': 'globe',
    '🌐': 'globe', '🔎': 'search', '🔍': 'search', '☁': 'cloud', '🔄': 'sync', '📦': 'box', '🗜': 'box',
    '📌': 'pin', '🍅': 'tomato', '💾': 'floppy', '📚': 'books', '📓': 'notebook', '🏫': 'school',
    '📕': 'bookR', '📗': 'bookG', '📘': 'bookB', '📙': 'bookY', '🖼': 'picture', '🪙': 'coin',
    '📂': 'folder', '📁': 'folder', '🗂': 'folder', '⏰': 'alarm', '✅': 'check', '🌙': 'moon',
    '🗓': 'calendar', '⏱': 'stopwatch', '🛍': 'bag', '✏': 'pencil', '🎧': 'headphones', '👓': 'glasses',
    '🧢': 'cap', '🧶': 'yarn', '🌧': 'rain', '☕': 'cup', '🍵': 'cup', '🔥': 'fire', '🎵': 'music',
    '🔗': 'link', '🐍': 'page', '☀': 'sun', '🌷': 'tulip', '💤': 'zzz', '☂': 'umbrella', '⭐': 'star',
    '🗑': 'trash', '📧': 'mail', '⚠': 'warn', '🎉': 'party', '📎': 'clip', '🔰': 'leaf', '✂': 'scissors', '⏩': 'ff', '🎬': 'film', '📺': 'tv', '🎮': 'game', '📖': 'openbook', '🎂': 'cake', '🌿': 'leaf', '🧸': 'bear', '💡': 'bulb', '🙏': 'pray',
    '😆': 'mGreat', '😊': 'mGood', '😟': 'mMeh', '🙂': 'face2', '😐': 'mOk', '😣': 'face4', '😴': 'face5', '😢': 'mSad',
  };
  const cache = {};
  function svg(name) {
    if (cache[name]) return cache[name];
    const rows = I[name];
    let out = '';
    rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) {
        const c = PAL[r[x]];
        if (c) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
      }
    });
    return (cache[name] = `<svg viewBox="0 0 10 10" width="1em" height="1em" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`);
  }
  const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length);
  const RE = new RegExp('(' + KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?', 'gu');
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'svg', 'CODE']);

  function fix(node) {
    if (node.nodeType === 3) {
      const t = node.nodeValue;
      RE.lastIndex = 0;
      if (!RE.test(t)) return;
      const p = node.parentNode;
      if (!p || SKIP.has(p.nodeName) || (p.closest && p.closest('[data-nopix]'))) return;
      RE.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let m;
      while ((m = RE.exec(t))) {
        if (m.index > last) frag.append(t.slice(last, m.index));
        const s = document.createElement('span');
        s.className = 'pxi';
        s.innerHTML = svg(MAP[m[1]]);
        s.setAttribute('role', 'img');
        s.setAttribute('aria-label', m[0]);
        frag.append(s);
        last = m.index + m[0].length;
      }
      if (last < t.length) frag.append(t.slice(last));
      p.replaceChild(frag, node);
      return;
    }
    if (node.nodeType === 1 && !SKIP.has(node.nodeName)) {
      for (const c of [...node.childNodes]) fix(c);
    }
  }
  const style = document.createElement('style');
  style.textContent = '.pxi{display:inline-block;width:1em;height:1em;vertical-align:-0.14em;line-height:0}.pxi svg{display:block;width:100%;height:100%}';
  document.head.append(style);
  function start() {
    fix(document.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') fix(m.target);
        for (const n of m.addedNodes) fix(n);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
  window.pixIcon = (name) => svg(name);
})();
