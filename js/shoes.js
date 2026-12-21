/* Rosette: hand-drawn SVG shoes. Every shoe is drawn from a few paths and
   recoloured from the COLORS table, so one set of drawings covers the catalogue. */
(function () {
  var W = 1.4;

  function stroke(c, w) {
    return 'stroke="' + c.ink + '" stroke-opacity=".7" stroke-width="' + (w || W) + '" stroke-linejoin="round" stroke-linecap="round"';
  }
  function path(d, fill, c, w) {
    return '<path d="' + d + '" fill="' + fill + '" ' + stroke(c, w) + '/>';
  }
  /* a thick strap: ink outline underneath, colour on top */
  function band(d, color, c, w) {
    return '<path d="' + d + '" fill="none" stroke="' + c.ink + '" stroke-width="' + (w + 3) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
           '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function shine(d) {
    return '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>';
  }
  function bow(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      path('M0 0 C-28 -24 -38 8 -28 16 C-18 24 -6 8 0 0 Z', c.accent, c) +
      path('M0 0 C28 -24 38 8 28 16 C18 24 6 8 0 0 Z', c.accent, c) +
      path('M-3 -6 a7 7 0 1 0 0.1 0 Z', c.accent, c) + '</g>';
  }

  var shapes = {
    pump: function (c, o) {
      var heel = o.heel || 'stiletto', upper, sole, h, shn;
      if (heel === 'kitten') {
        upper = 'M54 92 C54 78 70 76 82 88 C108 108 136 122 176 126 C222 132 268 140 292 172 C300 184 296 194 284 196 C250 200 214 194 176 188 C140 182 104 178 74 172 C58 166 52 134 54 92 Z';
        sole = 'M74 172 C104 178 140 182 176 188 C214 194 250 200 284 196';
        h = 'M58 164 L90 174 L81 202 L66 202 Z';
        shn = 'M64 100 C64 122 66 142 72 156';
      } else {
        upper = 'M54 66 C54 52 70 50 82 62 C108 88 136 110 176 118 C222 126 268 134 292 170 C300 182 296 192 284 194 C250 198 214 190 176 178 C140 166 104 156 74 148 C58 142 52 110 54 66 Z';
        sole = 'M74 148 C104 156 140 166 176 178 C214 190 250 198 284 194';
        h = heel === 'block' ? 'M54 138 L94 152 L90 202 L62 202 Z' : 'M58 140 L88 152 L70 202 L63 202 Z';
        shn = 'M63 76 C63 100 65 120 71 134';
      }
      var out = path(h, c.sole, c) + path(upper, c.main, c);
      out += '<path d="' + (heel === 'kitten' ? 'M82 88 C108 108 136 122 176 126' : 'M82 62 C108 88 136 110 176 118') + '" fill="none" stroke="' + c.accent + '" stroke-width="3.5" stroke-linecap="round"/>';
      out += '<path d="' + sole + '" fill="none" stroke="' + c.sole + '" stroke-width="5" stroke-linecap="round"/>';
      out += shine(shn) + shine(heel === 'kitten' ? 'M194 134 C226 140 262 150 282 172' : 'M190 126 C224 134 260 142 282 164');
      if (o.strap) {
        out += band('M126 100 L152 170', c.accent, c, 9);
        out += '<circle cx="138" cy="130" r="4.5" fill="' + c.main + '" ' + stroke(c, 2) + '/>';
      }
      return out;
    },

    ballet: function (c, o) {
      var out = path('M56 186 H284 C292 186 292 198 284 198 H62 C54 198 52 190 56 186 Z', c.sole, c);
      out += path('M58 128 C58 114 74 110 88 118 C108 130 128 144 160 146 C200 148 252 146 282 164 C292 172 290 184 278 190 L66 190 C56 186 54 172 56 150 Z', c.main, c);
      out += '<path d="M88 118 C108 130 128 144 160 146" fill="none" stroke="' + c.accent + '" stroke-width="3.5" stroke-linecap="round"/>';
      out += shine('M64 136 C64 152 64 166 66 176') + shine('M214 152 C244 152 266 160 278 172');
      if (o.bow) out += bow(204, 156, 1, c);
      return out;
    },

    loafer: function (c) {
      var out = path('M52 184 H292 C296 184 296 192 292 194 H80 L74 204 H56 C50 204 50 192 52 184 Z', c.sole, c);
      out += path('M56 104 C56 92 72 90 84 98 L120 116 C146 126 196 122 226 132 C262 142 290 156 292 176 L292 186 L62 186 C54 170 54 130 56 104 Z', c.main, c);
      out += '<path d="M84 98 L120 116 C146 126 196 122 226 132" fill="none" stroke="' + c.accent + '" stroke-width="3.5" stroke-linecap="round"/>';
      out += band('M146 124 C168 128 196 126 216 132', c.accent, c, 11);
      out += '<rect x="170" y="123" width="16" height="7" rx="3.5" fill="' + c.main + '" ' + stroke(c, 2) + '/>';
      out += shine('M62 112 C62 136 62 156 64 172');
      return out;
    },

    sneaker: function (c) {
      var cream = '#FFF6F7', out = '';
      out += '<rect x="44" y="164" width="254" height="32" rx="16" fill="' + (c.main === '#F4ECE6' ? c.sole : cream) + '" ' + stroke(c) + '/>';
      out += '<path d="M58 182 H284" stroke="' + c.sole + '" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
      out += path('M58 106 C58 88 70 80 86 82 L116 88 C130 72 152 68 170 80 C192 98 212 114 242 124 C272 132 294 146 294 168 L56 168 C54 150 56 128 58 106 Z', c.main, c);
      out += path('M244 125 C274 133 294 147 294 168 L234 168 C236 152 240 136 244 125 Z', c.accent, c);
      out += path('M58 106 C58 130 56 150 56 168 L84 168 C80 146 82 118 86 82 C70 80 58 88 58 106 Z', c.accent, c);
      for (var i = 0; i < 4; i++) {
        var cx = 140 + i * 20, cy = 92 + i * 9;
        out += '<path d="M' + (cx + 3) + ' ' + (cy - 8) + ' L' + (cx - 3) + ' ' + (cy + 8) + '" stroke="' + c.ink + '" stroke-width="3" stroke-linecap="round"/>';
        out += '<path d="M' + (cx + 3) + ' ' + (cy - 8) + ' L' + (cx - 3) + ' ' + (cy + 8) + '" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/>';
      }
      out += shine('M96 130 C120 120 160 122 210 138');
      return out;
    },

    sandal: function (c, o) {
      var heel = o.heel || 'stiletto';
      var h = heel === 'block' ? 'M58 146 L96 158 L90 202 L64 202 Z' : 'M62 146 L92 156 L72 202 L66 202 Z';
      var out = path(h, c.sole, c);
      out += band('M64 148 C106 158 148 170 190 180 C232 190 268 192 292 186', c.sole, c, 9);
      out += band('M66 150 C58 116 74 92 100 98 C132 106 160 132 182 176', c.main, c, 8);
      out += band('M190 180 C198 142 242 140 264 186', c.main, c, 8);
      out += '<circle cx="96" cy="100" r="5" fill="' + c.accent + '" ' + stroke(c, 2) + '/>';
      return out;
    },

    mule: function (c, o) {
      var out = path('M56 148 L96 158 L90 202 L64 202 Z', c.sole, c);
      out += band('M62 150 C100 158 140 168 182 178 C222 188 262 190 288 186', c.sole, c, 9);
      out += path('M148 172 C152 124 226 118 266 160 C278 172 276 186 260 188 L168 180 C154 178 146 176 148 172 Z', c.main, c);
      out += shine('M170 150 C192 134 226 134 250 154');
      if (o.bow) out += bow(214, 142, .8, c);
      return out;
    },

    slide: function (c) {
      var out = band('M60 188 H292', c.sole, c, 10);
      out += path('M138 186 C146 142 232 136 272 174 C282 184 276 192 262 192 L150 192 C140 192 136 190 138 186 Z', c.main, c);
      out += shine('M164 164 C190 150 226 150 252 168');
      return out;
    },

    boot: function (c) {
      var out = path('M72 28 H134 C136 68 138 94 150 106 C178 126 252 132 286 158 C298 168 294 186 280 190 L104 190 L100 202 L62 202 L66 160 C68 120 72 70 72 28 Z', c.main, c);
      out += path('M72 28 H134 L135 48 H72.5 Z', c.accent, c);
      out += '<path d="M104 190 L280 190 M62 202 L100 202" stroke="' + c.sole + '" stroke-width="6" stroke-linecap="round"/>';
      out += '<path d="M112 56 L119 150" stroke="' + c.ink + '" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/>';
      out += '<rect x="108" y="150" width="14" height="8" rx="4" fill="' + c.accent + '" ' + stroke(c, 2) + '/>';
      out += shine('M80 60 C80 90 79 120 77 148');
      return out;
    }
  };

  /* shoeSVG('pump', 'burgundy', {heel:'stiletto', bow:true, strap:true}) */
  window.shoeSVG = function (type, colorKey, opts) {
    var c = window.COLORS[colorKey] || window.COLORS.blush;
    var o = opts || {};
    var draw = shapes[type] || shapes.pump;
    return '<svg class="shoe" viewBox="0 0 320 220" role="img" aria-label="' + (o.label || 'Illustration of a shoe') + '" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="170" cy="207" rx="124" ry="6" fill="#5E1228" opacity=".1"/>' +
      draw(c, o) + '</svg>';
  };

  window.sparkle = function (size, color) {
    return '<svg class="sparkle" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 C12.8 8 16 11.2 23 12 C16 12.8 12.8 16 12 23 C11.2 16 8 12.8 1 12 C8 11.2 11.2 8 12 1 Z" fill="' + (color || '#6B1230') + '"/></svg>';
  };
})();
