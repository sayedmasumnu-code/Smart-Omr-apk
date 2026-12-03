
const $ = id => document.getElementById(id);
const letters = ["ক","খ","গ","ঘ"];

let key = Array(30).fill("");
let ans = Array(30).fill("");
let scanFlags = Array(30).fill("");
let img = null, rot = 0, box = null, drag = false, origin = null;

const keyGrid = $("keyGrid");
const studentGrid = $("studentGrid");
const photo = $("photo");
const ctx = photo.getContext("2d");
const preview = $("preview");

function readStore() {
  try {
    key = JSON.parse(
      localStorage.getItem("omr_key_v7") ||
      localStorage.getItem("omr_key_v6") ||
      localStorage.getItem("omr_key_v4") ||
      localStorage.getItem("omr_key_v3") ||
      localStorage.getItem("omrKey")
    ) || Array(30).fill("");

    ans = JSON.parse(
      localStorage.getItem("omr_ans_v7") ||
      localStorage.getItem("omr_ans_v6") ||
      localStorage.getItem("omr_ans_v4") ||
      localStorage.getItem("omr_ans_v3")
    ) || Array(30).fill("");

    scanFlags = JSON.parse(
      localStorage.getItem("omr_flags_v7")
    ) || Array(30).fill("");

    $("examName").value =
      localStorage.getItem("omr_exam_v7") ||
      localStorage.getItem("omr_exam_v6") ||
      localStorage.getItem("omr_exam_v4") ||
      localStorage.getItem("omr_exam_v3") || "";
  } catch (e) {
    key = Array(30).fill("");
    ans = Array(30).fill("");
    scanFlags = Array(30).fill("");
  }
}

function persistKey() {
  localStorage.setItem("omr_key_v7", JSON.stringify(key));
  localStorage.setItem("omr_exam_v7", $("examName").value);
  $("keyStatus").textContent = "সংরক্ষিত ✓ (এই ডিভাইসে)";
  updateResult();
}

function persistAns() {
  localStorage.setItem("omr_ans_v7", JSON.stringify(ans));
  localStorage.setItem("omr_flags_v7", JSON.stringify(scanFlags));
  updateResult();
}

function makeGrid(target, arr, isKey) {
  target.innerHTML = "";

  arr.forEach((v, i) => {
    const d = document.createElement("div");
    d.className = "cell";

    const status = !isKey ? scanFlags[i] : "";
    let tag = "";

    if (status === "multiple") tag = " · একাধিক";
    else if (status === "unclear") tag = " · অস্পষ্ট";

    const s = document.createElement("select");
    s.innerHTML =
      '<option value="">' +
      (isKey ? "নির্বাচন" : "ফাঁকা/সন্দেহ") +
      '</option>' +
      letters.map(x => '<option value="' + x + '">' + x + '</option>').join("");

    s.value = v || "";

    s.onchange = () => {
      arr[i] = s.value;

      if (!isKey) {
        scanFlags[i] = "";
        persistAns();
        makeGrid(studentGrid, ans, false);
      } else {
        persistKey();
      }
    };

    d.innerHTML = "<b>প্রশ্ন " + (i + 1) + tag + "</b>";
    d.append(s);
    target.append(d);
  });
}

function render() {
  makeGrid(keyGrid, key, true);
  makeGrid(studentGrid, ans, false);
}

readStore();
render();

$("examName").oninput = persistKey;

$("saveKey").onclick = () => {
  if (key.some(x => !x)) {
    alert("সব ৩০টি সঠিক উত্তর নির্বাচন করুন।");
    return;
  }

  persistKey();
  $("keyStatus").textContent =
    "সব ৩০টি Answer Key সংরক্ষিত ✓";
};

$("clearKey").onclick = () => {
  if (!confirm("সব Answer Key মুছবেন?")) return;

  key = Array(30).fill("");
  persistKey();
  render();
};

function load(f) {
  if (!f) return;

  const im = new Image();

  im.onload = () => {
    img = im;
    rot = 0;
    box = null;
    $("imageArea").hidden = false;
    $("imageStatus").textContent =
      "ছবি লোড হয়েছে। দুইটি উত্তর-গ্রিড Crop করুন।";
    draw();
  };

  im.onerror = () => {
    $("imageStatus").textContent =
      "ছবি খোলা যায়নি। অন্য ছবি নির্বাচন করুন।";
  };

  im.src = URL.createObjectURL(f);
}

$("cameraInput").onchange = e => load(e.target.files[0]);
$("galleryInput").onchange = e => load(e.target.files[0]);

function drawBase() {
  let w = img.naturalWidth;
  let h = img.naturalHeight;

  if (rot % 180) [w, h] = [h, w];

  const sc = Math.min(1600 / w, 1600 / h, 1);

  photo.width = Math.round(w * sc);
  photo.height = Math.round(h * sc);

  ctx.clearRect(0, 0, photo.width, photo.height);
  ctx.save();
  ctx.translate(photo.width / 2, photo.height / 2);
  ctx.rotate(rot * Math.PI / 180);

  ctx.drawImage(
    img,
    -img.naturalWidth * sc / 2,
    -img.naturalHeight * sc / 2,
    img.naturalWidth * sc,
    img.naturalHeight * sc
  );

  ctx.restore();
}

function paint() {
  drawBase();

  if (box) {
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 4;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    preview.width = Math.max(1, Math.round(box.w));
    preview.height = Math.max(1, Math.round(box.h));

    preview.getContext("2d").drawImage(
      photo,
      box.x, box.y, box.w, box.h,
      0, 0, preview.width, preview.height
    );
  }
}

function draw() {
  paint();
}

function xy(e) {
  const r = photo.getBoundingClientRect();

  return {
    x: (e.clientX - r.left) * photo.width / r.width,
    y: (e.clientY - r.top) * photo.height / r.height
  };
}

photo.onpointerdown = e => {
  if (!img) return;

  drag = true;
  origin = xy(e);
  box = { x: origin.x, y: origin.y, w: 0, h: 0 };
  photo.setPointerCapture(e.pointerId);
};

photo.onpointermove = e => {
  if (!drag) return;

  const p = xy(e);

  box = {
    x: Math.min(origin.x, p.x),
    y: Math.min(origin.y, p.y),
    w: Math.abs(origin.x - p.x),
    h: Math.abs(origin.y - p.y)
  };

  paint();
};

photo.onpointerup = () => {
  drag = false;
};

$("rotate").onclick = () => {
  rot = (rot + 90) % 360;
  box = null;
  draw();
};

$("resetCrop").onclick = () => {
  box = null;
  paint();
};

/* OMR SCANNER */

function scan() {
  if (!box || box.w < 260 || box.h < 450) {
    $("scanStatus").textContent =
      "দুইটি উত্তর-গ্রিডসহ সম্পূর্ণ অংশ Crop করুন।";
    return;
  }

  const c = document.createElement("canvas");
  c.width = Math.round(box.w);
  c.height = Math.round(box.h);

  const cx = c.getContext("2d", {
    willReadFrequently: true
  });

  cx.drawImage(
    photo,
    box.x, box.y, box.w, box.h,
    0, 0, c.width, c.height
  );

  const data = cx.getImageData(
    0, 0, c.width, c.height
  ).data;

  const w = c.width;
  const h = c.height;

  // বৃত্তের আনুমানিক কেন্দ্র
  const xCenters = [
    0.223, 0.300, 0.381, 0.465,
    0.692, 0.775, 0.859, 0.951
  ];

  const firstRowY = 0.090;
  const rowStep = 0.063;

  let detected = 0;
  let blank = 0;
  let multiple = 0;
  let unclear = 0;

  scanFlags = Array(30).fill("");

  for (let q = 0; q < 30; q++) {
    const block = q < 15 ? 0 : 1;
    const row = q % 15;

    const cy = (firstRowY + row * rowStep) * h;
    const scores = [];

    for (let col = 0; col < 4; col++) {
      const x = xCenters[block * 4 + col] * w;

      const rx = Math.max(4, Math.round(w * 0.010));
      const ry = Math.max(5, Math.round(h * 0.010));

      let dark = 0;
      let total = 0;

      for (
        let yy = Math.max(0, Math.floor(cy - ry));
        yy < Math.min(h, Math.ceil(cy + ry));
        yy++
      ) {
        for (
          let xx = Math.max(0, Math.floor(x - rx));
          xx < Math.min(w, Math.ceil(x + rx));
          xx++
        ) {
          const k = (yy * w + xx) * 4;

          const r = data[k];
          const g = data[k + 1];
          const b = data[k + 2];

          const gray = (r + g + b) / 3;
          const spread =
            Math.max(r, g, b) - Math.min(r, g, b);

          if (gray < 125 && spread < 80) dark++;

          total++;
        }
      }

      scores.push(total ? dark / total : 0);
    }

    const ranked = scores
      .map((v, i) => ({ v, i }))
      .sort((a, b) => b.v - a.v);

    const best = ranked[0].v;
    const second = ranked[1].v;

    if (best >= 0.16 && second >= 0.13) {
      ans[q] = "";
      scanFlags[q] = "multiple";
      multiple++;
    } else if (best >= 0.16) {
      ans[q] = letters[ranked[0].i];
      scanFlags[q] = "detected";
      detected++;
    } else if (best >= 0.09) {
      ans[q] = "";
      scanFlags[q] = "unclear";
      unclear++;
    } else {
      ans[q] = "";
      scanFlags[q] = "blank";
      blank++;
    }
  }

  persistAns();
  render();

  $("scanStatus").innerHTML =
    "<b>" + detected + "টি উত্তর শনাক্ত হয়েছে।</b><br>" +
    multiple + "টি একাধিক দাগ · " +
    unclear + "টি অস্পষ্ট · " +
    blank + "টি ফাঁকা।<br>" +
    "সন্দেহজনক উত্তর হাতে যাচাই করুন।";

  updateResult();
}

$("scan").onclick = scan;

/* RESULT */

function updateResult() {
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  let multi = 0;
  let unclear = 0;
  let missing = 0;

  for (let i = 0; i < 30; i++) {
    if (!key[i]) {
      missing++;
      continue;
    }

    if (scanFlags[i] === "multiple") {
      multi++;
      continue;
    }

    if (scanFlags[i] === "unclear") {
      unclear++;
      continue;
    }

    if (!ans[i]) {
      blank++;
    } else if (ans[i] === key[i]) {
      correct++;
    } else {
      wrong++;
    }
  }

  const el = $("results");

  if (!el) return;

  if (missing === 30) {
    el.textContent =
      "আগে Answer Key নির্বাচন ও সংরক্ষণ করুন।";
    return;
  }

  el.innerHTML =
    "<b>" + ($("examName").value || "পরীক্ষার ফলাফল") +
    "</b><br>" +
    "সঠিক: " + correct +
    " · ভুল: " + wrong +
    " · ফাঁকা: " + blank +
    " · একাধিক: " + multi +
    " · অস্পষ্ট: " + unclear +
    "<br><b>প্রাপ্ত নম্বর: " + correct +
    "/" + (30 - missing) + "</b><br>" +
    "<small>Answer Key দেওয়া হয়েছে " +
    (30 - missing) + "/৩০টি প্রশ্নে। " +
    (missing ? "আরও " + missing + "টি বাকি।" :
    "সব Answer Key দেওয়া হয়েছে।") +
    "</small>";
}

$("calculate").onclick = () => {
  if (key.some(x => !x)) {
    alert("সব ৩০টি Answer Key নির্বাচন ও সংরক্ষণ করুন।");
    return;
  }

  updateResult();

  $("results").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
};

$("csv").onclick = () => {
  const rows = [
    ["প্রশ্ন", "সঠিক উত্তর", "শিক্ষার্থীর উত্তর", "স্ক্যান অবস্থা", "ফলাফল"],
    ...ans.map((a, i) => [
      i + 1,
      key[i],
      a,
      scanFlags[i],
      scanFlags[i] === "multiple" ? "একাধিক উত্তর" :
      scanFlags[i] === "unclear" ? "অস্পষ্ট" :
      a ? (a === key[i] ? "সঠিক" : "ভুল") : "ফাঁকা"
    ])
  ];

  const blob = new Blob(
    ["\ufeff" + rows.map(r => r.join(",")).join("\n")],
    { type: "text/csv;charset=utf-8" }
  );

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "omr-result.csv";
  a.click();

  URL.revokeObjectURL(a.href);
};

updateResult();

if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
