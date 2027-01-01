/* Compact QR encoder for byte mode, ECC M, versions 1-10. Used only to draw real, scannable codes. */
(function (global) {
  var EXP = new Array(256);
  var LOG = new Array(256);
  (function initGalois() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    EXP[255] = EXP[0];
  })();

  function gfMul(a, b) {
    if (!a || !b) return 0;
    return EXP[(LOG[a] + LOG[b]) % 255];
  }

  function rsGenerator(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = data.slice();
    for (var i = 0; i < ecLen; i++) res.push(0);
    for (i = 0; i < data.length; i++) {
      var coef = res[i];
      if (!coef) continue;
      for (var j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return res.slice(data.length);
  }

  var VERSIONS = {
    1: { size: 21, data: 16, ec: 10, blocks: [1], align: [] },
    2: { size: 25, data: 28, ec: 16, blocks: [1], align: [6, 18] },
    3: { size: 29, data: 44, ec: 26, blocks: [1], align: [6, 22] },
    4: { size: 33, data: 64, ec: 18, blocks: [2], align: [6, 26] },
    5: { size: 37, data: 86, ec: 24, blocks: [2], align: [6, 30] },
    6: { size: 41, data: 108, ec: 16, blocks: [4], align: [6, 34] },
    7: { size: 45, data: 124, ec: 18, blocks: [4], align: [6, 22, 38] },
    8: { size: 49, data: 154, ec: 22, blocks: [2, 2], align: [6, 24, 42] },
    9: { size: 53, data: 182, ec: 22, blocks: [3, 2], align: [6, 26, 46] },
    10: { size: 57, data: 216, ec: 26, blocks: [4, 1], align: [6, 28, 50] }
  };

  function chooseVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var info = VERSIONS[v];
      var countBits = v < 10 ? 8 : 16;
      var needed = 4 + countBits + byteLen * 8 + 4;
      if (needed <= info.data * 8) return v;
    }
    return 0;
  }

  function bitsToBytes(bits) {
    while (bits.length % 8) bits.push(0);
    var out = [];
    for (var i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      out.push(b);
    }
    return out;
  }

  function encodeData(text, version) {
    var info = VERSIONS[version];
    var bytes = [];
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code > 255) code = 63;
      bytes.push(code);
    }
    var bits = [0, 1, 0, 0];
    var countBits = version < 10 ? 8 : 16;
    for (i = countBits - 1; i >= 0; i--) bits.push((bytes.length >> i) & 1);
    for (i = 0; i < bytes.length; i++) {
      for (var b = 7; b >= 0; b--) bits.push((bytes[i] >> b) & 1);
    }
    var capacity = info.data * 8;
    var remain = Math.min(4, capacity - bits.length);
    for (i = 0; i < remain; i++) bits.push(0);
    var data = bitsToBytes(bits);
    var pad = [0xec, 0x11];
    var p = 0;
    while (data.length < info.data) data.push(pad[p++ % 2]);
    return data;
  }

  function interleave(data, version) {
    var info = VERSIONS[version];
    var groups = info.blocks;
    var blockCount = groups.reduce(function (a, b) { return a + b; }, 0);
    var shortLen = Math.floor(info.data / blockCount);
    var longCount = info.data % blockCount;
    var shortCount = blockCount - longCount;
    var blocks = [];
    var offset = 0;
    var i;
    for (i = 0; i < shortCount; i++) {
      var chunk = data.slice(offset, offset + shortLen);
      offset += shortLen;
      blocks.push({ data: chunk, ec: rsEncode(chunk, info.ec) });
    }
    for (i = 0; i < longCount; i++) {
      chunk = data.slice(offset, offset + shortLen + 1);
      offset += shortLen + 1;
      blocks.push({ data: chunk, ec: rsEncode(chunk, info.ec) });
    }
    var out = [];
    var maxData = shortLen + (longCount ? 1 : 0);
    for (i = 0; i < maxData; i++) {
      for (var j = 0; j < blocks.length; j++) {
        if (i < blocks[j].data.length) out.push(blocks[j].data[i]);
      }
    }
    for (i = 0; i < info.ec; i++) {
      for (j = 0; j < blocks.length; j++) out.push(blocks[j].ec[i]);
    }
    return out;
  }

  function makeMatrix(size) {
    var m = [];
    for (var y = 0; y < size; y++) {
      m[y] = [];
      for (var x = 0; x < size; x++) m[y][x] = null;
    }
    return m;
  }

  function setFinder(m, x, y) {
    for (var dy = -1; dy <= 7; dy++) {
      for (var dx = -1; dx <= 7; dx++) {
        var xx = x + dx;
        var yy = y + dy;
        if (yy < 0 || xx < 0 || yy >= m.length || xx >= m.length) continue;
        var on = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 &&
          (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        m[yy][xx] = on ? 1 : 0;
      }
    }
  }

  function setAlign(m, cx, cy) {
    for (var dy = -2; dy <= 2; dy++) {
      for (var dx = -2; dx <= 2; dx++) {
        var on = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
        m[cy + dy][cx + dx] = on ? 1 : 0;
      }
    }
  }

  function reserveFormat(m) {
    var size = m.length;
    var i;
    for (i = 0; i < 9; i++) {
      if (m[8][i] === null) m[8][i] = 0;
      if (m[i][8] === null) m[i][8] = 0;
    }
    for (i = 0; i < 8; i++) {
      if (m[8][size - 1 - i] === null) m[8][size - 1 - i] = 0;
      if (m[size - 1 - i][8] === null) m[size - 1 - i][8] = 0;
    }
    m[size - 8][8] = 1;
  }

  function placeData(m, bytes) {
    var size = m.length;
    var bits = [];
    for (var i = 0; i < bytes.length; i++) {
      for (var b = 7; b >= 0; b--) bits.push((bytes[i] >> b) & 1);
    }
    var bit = 0;
    var upward = true;
    for (var x = size - 1; x > 0; x -= 2) {
      if (x === 6) x--;
      for (var irow = 0; irow < size; irow++) {
        var y = upward ? size - 1 - irow : irow;
        for (var dx = 0; dx < 2; dx++) {
          var xx = x - dx;
          if (m[y][xx] !== null) continue;
          m[y][xx] = bit < bits.length ? bits[bit++] : 0;
        }
      }
      upward = !upward;
    }
  }

  function maskFn(id, x, y) {
    switch (id) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    }
  }

  function applyMask(src, reserved, id) {
    var size = src.length;
    var m = [];
    for (var y = 0; y < size; y++) {
      m[y] = src[y].slice();
      for (var x = 0; x < size; x++) {
        if (!reserved[y][x] && maskFn(id, x, y)) m[y][x] ^= 1;
      }
    }
    return m;
  }

  function formatBits(mask) {
    var data = (0 << 3) | mask; /* ECC M is 00 */
    var d = data << 10;
    var poly = 0x537;
    for (var i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= poly << (i - 10);
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function drawFormat(m, mask) {
    var bits = formatBits(mask);
    var size = m.length;
    var coords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    var i;
    for (i = 0; i < 15; i++) {
      var bit = (bits >> (14 - i)) & 1;
      m[coords[i][0]][coords[i][1]] = bit;
    }
    for (i = 0; i < 8; i++) m[size - 1 - i][8] = (bits >> (14 - i)) & 1;
    for (i = 8; i < 15; i++) m[8][size - 15 + i] = (bits >> (14 - i)) & 1;
    m[size - 8][8] = 1;
  }

  function penalty(m) {
    var size = m.length;
    var score = 0;
    var x, y, run, color;
    for (y = 0; y < size; y++) {
      run = 1;
      for (x = 1; x < size; x++) {
        if (m[y][x] === m[y][x - 1]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (x = 0; x < size; x++) {
      run = 1;
      for (y = 1; y < size; y++) {
        if (m[y][x] === m[y - 1][x]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (y = 0; y < size - 1; y++) {
      for (x = 0; x < size - 1; x++) {
        color = m[y][x];
        if (color === m[y][x + 1] && color === m[y + 1][x] && color === m[y + 1][x + 1]) score += 3;
      }
    }
    var pattern = [1, 0, 1, 1, 1, 0, 1];
    function hasPattern(get) {
      for (var i = 0; i <= size - 7; i++) {
        var ok = true;
        for (var k = 0; k < 7; k++) if (get(i + k) !== pattern[k]) ok = false;
        if (!ok) continue;
        var left = true;
        var right = true;
        for (k = 1; k <= 4; k++) {
          if (i - k < 0 || get(i - k) !== 0) left = false;
          if (i + 6 + k >= size || get(i + 6 + k) !== 0) right = false;
        }
        if (left || right) score += 40;
      }
    }
    for (y = 0; y < size; y++) hasPattern(function (i) { return m[y][i]; });
    for (x = 0; x < size; x++) hasPattern(function (i) { return m[i][x]; });
    var dark = 0;
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) dark += m[y][x];
    var percent = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
  }

  function buildReserved(base) {
    var size = base.length;
    var reserved = [];
    for (var y = 0; y < size; y++) {
      reserved[y] = [];
      for (var x = 0; x < size; x++) reserved[y][x] = base[y][x] !== null;
    }
    return reserved;
  }

  function encode(text) {
    var version = chooseVersion(text.length);
    if (!version) return null;
    var info = VERSIONS[version];
    var data = encodeData(text, version);
    var codewords = interleave(data, version);
    var matrix = makeMatrix(info.size);
    setFinder(matrix, 0, 0);
    setFinder(matrix, info.size - 7, 0);
    setFinder(matrix, 0, info.size - 7);
    var i, j;
    for (i = 8; i < info.size - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }
    if (info.align.length) {
      for (i = 0; i < info.align.length; i++) {
        for (j = 0; j < info.align.length; j++) {
          var cx = info.align[i];
          var cy = info.align[j];
          if ((cx < 9 && cy < 9) || (cx > info.size - 10 && cy < 9) || (cx < 9 && cy > info.size - 10)) continue;
          setAlign(matrix, cx, cy);
        }
      }
    }
    reserveFormat(matrix);
    var reserved = buildReserved(matrix);
    placeData(matrix, codewords);
    var best = null;
    var bestScore = Infinity;
    var bestMask = 0;
    for (i = 0; i < 8; i++) {
      var masked = applyMask(matrix, reserved, i);
      drawFormat(masked, i);
      var score = penalty(masked);
      if (score < bestScore) {
        bestScore = score;
        best = masked;
        bestMask = i;
      }
    }
    return { size: info.size, modules: best, mask: bestMask, version: version };
  }

  function toSvg(text, sizePx) {
    var qr = encode(text);
    if (!qr) return "";
    var dim = qr.size + 8;
    var scale = (sizePx || 148) / dim;
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + " " + dim + '" width="' + (sizePx || 148) + '" height="' + (sizePx || 148) + '" role="img" aria-label="QR code linking to the visitor preview">'];
    parts.push('<rect width="' + dim + '" height="' + dim + '" fill="#ffffff"/>');
    for (var y = 0; y < qr.size; y++) {
      for (var x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) {
          parts.push('<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="1" height="1" fill="#1b2a4a"/>');
        }
      }
    }
    parts.push("</svg>");
    return parts.join("");
  }

  global.ExhibitQR = { encode: encode, toSvg: toSvg };
})(window);
