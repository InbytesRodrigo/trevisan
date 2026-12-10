function readableTextColor(hex) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? '#000000' : '#ffffff';
}

export function themeColor(value, backgroundVariable, textVariable) {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) return {};
  return { [backgroundVariable]: value, [textVariable]: readableTextColor(value) };
}

const paletteDefaults = {
  colorPrimary: '#18118d',
  colorAccent: '#7100bb',
  colorBlue: '#0759f7',
  colorCyan: '#00c5ff',
  colorMagenta: '#d000bb',
  colorText: '#1a1a2e',
  colorMuted: '#5b6478',
  colorBg: '#ffffff',
  colorSoft: '#f1f5fe',
  colorLine: '#e5e9ed',
};

function pickColor(settings, key) {
  const value = settings?.[key];
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : paletteDefaults[key];
}

/**
 * Variáveis CSS do site inteiro a partir das cores escolhidas no painel.
 * Aplicado no elemento raiz para valer também em modais, catálogo e rodapé.
 */
export function siteThemeStyle(settings) {
  const primary = pickColor(settings, 'colorPrimary');
  const accent = pickColor(settings, 'colorAccent');
  const blue = pickColor(settings, 'colorBlue');
  const cyan = pickColor(settings, 'colorCyan');
  const magenta = pickColor(settings, 'colorMagenta');
  const text = pickColor(settings, 'colorText');
  const muted = pickColor(settings, 'colorMuted');
  const bg = pickColor(settings, 'colorBg');
  const soft = pickColor(settings, 'colorSoft');
  const line = pickColor(settings, 'colorLine');

  return {
    '--navy': primary,
    '--deep': primary,
    '--blue': blue,
    '--blue-2': blue,
    '--purple': accent,
    '--magenta': magenta,
    '--cyan': cyan,
    '--text': text,
    '--muted': muted,
    '--bg': bg,
    '--soft': soft,
    '--line': line,
    '--grad': `linear-gradient(51deg, ${accent} 0%, ${blue} 55%, ${cyan} 100%)`,
    '--grad-btn': `linear-gradient(110deg, ${blue}, ${accent} 66%, ${magenta})`,
  };
}
