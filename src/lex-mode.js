export function getLexGraphic(score) {
  if ([22, 32, 42, 52].includes(score)) {
    return {
      tone: "choice",
      scene: "puppet",
      title: "what would you do",
      caption: score + " scored",
      kicker: "Puppet crisis protocol",
      art: "?"
    };
  }

  const scoreSpecials = new Map([
    [7, { tone: "seven", scene: "seven", title: "SEVEN!", caption: "7 scored", kicker: "Straight to the board", art: "7" }],
    [10, { tone: "len", scene: "len", title: "Ten from Len", caption: "10 scored", kicker: "Live from the oche", art: "10" }],
    [19, { tone: "nineteen", scene: "nineteen", title: "N-N-N-N Nineteen", caption: "19 scored", kicker: "Two-second sampler engaged", art: "19" }],
    [26, { tone: "breakfast", scene: "breakfast", title: "Bed and Breakfast", caption: "26 scored: 20, 5 and 1", kicker: "Two and six, room included", art: "26" }],
    [30, { tone: "dirty", scene: "dirty", title: "Dirty 30", caption: "30 scored", kicker: "Filth level rising", art: "30" }],
    [40, { tone: "naughty", scene: "naughty", title: "Naughty 40", caption: "40 scored", kicker: "Behave yourself", art: "40" }],
    [50, { tone: "nifty", scene: "nifty", title: "Nifty 50", caption: "50 scored", kicker: "Chrome polished. Style engaged.", art: "50" }],
    [66, { tone: "clickety", scene: "clickety", title: "Clickety Click", caption: "66 scored", kicker: "Eyes down", art: "66" }]
  ]);
  if (scoreSpecials.has(score)) {
    return scoreSpecials.get(score);
  }

  if (score === 3) {
    return {
      tone: "wicked",
      scene: "wicked",
      title: "1, 2, 3",
      caption: "and I come with the wicked!",
      kicker: "Bassline emergency",
      art: "123"
    };
  }

  if (score === 100) {
    return {
      tone: "hundred",
      scene: "hundred",
      title: "ONE..... HUNDRED",
      caption: "Ton hit",
      kicker: "Caller voice engaged",
      art: "100"
    };
  }

  if (score === 180) {
    return {
      tone: "maximum",
      scene: "camera",
      title: "Take a Picture!",
      caption: "Maximum visit",
      kicker: "180 archive moment",
      art: "180"
    };
  }

  if (score === 60) {
    return {
      tone: "very-nice",
      scene: "very-nice",
      title: "Very Good, Very Nice",
      caption: "60 scored",
      kicker: "Meme compliance",
      art: "60"
    };
  }

  const dartScores = new Map([
    [80, ["Great First Dart", "First dart did the work"]],
    [120, ["Great Second Dart", "Second dart cleaned it up"]],
    [140, ["Great Third Dart", "Third dart bailed the visit"]]
  ]);
  if (dartScores.has(score)) {
    const [title, kicker] = dartScores.get(score);
    return { tone: "great-dart", scene: "darts", title, caption: score + " scored", kicker, art: String(score) };
  }

  if (score === 69) {
    return { tone: "giggity", scene: "lounge-ecstatic", title: "All the Giggity", caption: "69 scored", kicker: "Animated lounge legend", art: "69" };
  }

  if (score === 59) {
    return { tone: "low-giggity", scene: "lounge-sad", title: "Not enough Giggity", caption: "59 scored", kicker: "Animated lounge legend", art: "59" };
  }

  if (score === 79) {
    return { tone: "high-giggity", scene: "lounge-sad", title: "Too much Giggity", caption: "79 scored", kicker: "Animated lounge legend", art: "79" };
  }

  if (score === 33) {
    return { tone: "tirty-tree", scene: "irish", title: "Tirty Tree and a Turd", caption: "33 scored", kicker: "Pub pronunciation event", art: "33" };
  }

  return null;
}

export function lexSceneAsset(scene) {
  const assets = {
    puppet: "puppet-crisis",
    lounge: "lounge-legend",
    "lounge-ecstatic": "lounge-ecstatic",
    "lounge-sad": "lounge-sad",
    irish: "irish-33",
    camera: "camera-180",
    darts: "darts-great",
    wicked: "wicked-bass",
    hundred: "hundred-caller",
    "very-nice": "very-nice-60",
    dirty: "dirty-30",
    naughty: "naughty-40",
    nifty: "nifty-50",
    breakfast: "bed-breakfast-26",
    nineteen: "nineteen-19",
    seven: "seven-7",
    len: "ten-from-len-10",
    clickety: "clickety-click-66"
  };

  return assets[scene] || "darts-great";
}
