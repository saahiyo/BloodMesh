async () => {
  manually = true;
  const stash = [];
  body.classList.add("reel", "quiet");
  document
    .querySelector("header")
    .insertAdjacentHTML(
      "beforeend",
      '<div id="credit">Built in <b>Blood</b> Â· @shakirbuilds</div>',
    );
  body.insertAdjacentHTML(
    "beforeend",
    '<div id="outro">' +
      document.querySelector(".brand").outerHTML +
      '<div class="by">Built in <span>Blood</span> by @shakirbuilds</div></div>',
  );
  resize();
  for (const [i, k, b] of [
    [2, 0, 5000],
    [3, 0, 5000],
    [2, 1, 2000],
    [3, 2, 2000],
    [4, 3, 2000],
    [4, 0, 5000],
  ]) {
    budget = b;
    kind = k;
    await choose(i);
    while (!finished) await new Promise((resolve) => setTimeout(resolve, 25));
    stash.push({
      rows: items,
      k,
      b,
      src: source.getContext("2d").getImageData(0, 0, 1152, 1152),
      rgb: photoData,
    });
  }
  const ease = (x) => x * x * (3 - 2 * x);
  let prev = -1;
  window.direct = (t) => {
    const slide =
      t < 11.5
        ? 0
        : t < 16.25
          ? 1
          : t < 17.75
            ? 2
            : t < 19.25
              ? 3
              : t < 20.75
                ? 4
                : 5;
    const s = stash[slide];
    if (prev !== slide) {
      kind = s.k;
      items = s.rows;
      budget = s.b;
      resetBuffers();
      count = 0;
      photoData = s.rgb;
      source.getContext("2d").putImageData(s.src, 0, 0);
      $("timeline").max = budget;
      prev = slide;
    }
    const e = (a, b) => ease(clamp((t - a) / (b - a), 0, 1));
    let v = 0,
      amount = budget;
    explode = 0;
    zoom = 1;
    panX = 0;
    panY = 0;
    tilt = 0.4;
    values[1] = 78;
    yaw = -0.55;
    if (slide === 0) {
      explode = e(0.34, 1.54) - e(4.12, 5.1);
      if (explode > 0) v = 1;
      yaw = -0.56 + 1.45 * e(0.75, 4.75);
      tilt = 0.4 - 0.19 * e(1.42, 2.9) + 0.19 * e(2.94, 4.31);
      const eye = e(5.08, 6.55) - e(7.8, 8.8);
      zoom = 1 + 2.65 * eye;
      panX = 774 * zoom * 0.147 * eye;
      panY = 774 * zoom * 0.168 * eye;
      if (t >= 6.4 && t < 8.7) {
        v = 2;
        values[2] = 72 * e(6.4, 6.93);
      }
      if (t >= 8.87 && t < 10.18) {
        v = 3;
        values[3] = 95 * (e(8.87, 9.14) - e(9.92, 10.18));
      }
      if (t >= 10.18) amount = Math.floor(5000 * (1 - e(10.18, 11.5)) ** 2.2);
    } else if (slide === 1) {
      amount = Math.round(3 + 4997 * clamp((t - 11.5) / 3.1, 0, 1) ** 3.85);
      if (t >= 14.65) {
        v = 4;
        values[4] = 100 * (e(14.65, 15.32) - e(15.52, 16.21));
      }
    } else if (slide < 5) {
      const a = t - 16.25 - (slide - 2) * 1.5;
      amount = Math.round(34 + 1966 * Math.min(1, a / 1.12) ** 2.4);
      zoom = 1.07 - 0.07 * ease(a / 1.5);
    } else {
      amount = Math.round(120 + 4880 * e(20.75, 21.88) ** 2);
      zoom = 1 + 0.09 * e(20.75, 22.65);
    }
    setView(v);
    seek(amount);
    playing = amount < budget;
    if (v === 3) measure();
    update();
    render();
    $("total").textContent = kinds[kind] + "s";
    $("play").innerHTML = icon(playing ? "pause" : "play");
    $("outro").style.opacity = e(22.27, 22.66);
    $("outro").style.transform =
      "scale(" + (0.935 + 0.065 * e(22.2, 23.1)) + ")";
  };
};
