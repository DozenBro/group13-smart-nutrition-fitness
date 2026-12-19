import React from 'react';

// The seeded sets inherited a photo of only their first ingredient. Keep any
// replacement photo supplied by an editor and illustrate the original sets locally.
const ingredientImages = {
  'Bánh mì trứng ốp la': '500px-B%C3%A1nh_m%C3%AC_th%E1%BB%8Bt_n%C6%B0%E1%BB%9Bng.png',
  'Xôi xéo': '500px-Chapssal_%28glutinous_rice%29.jpg',
  'Xôi gà xé': '500px-Chapssal_%28glutinous_rice%29.jpg',
  'Yến mạch nấu sữa tươi không đường': '500px-Oat_milk_glass_and_bottles.jpg',
  'Cơm tấm sườn bì chả': '500px-Broken_rice_bris%C3%A9e.jpg',
  'Cơm trắng': '500px-Meshi_001.jpg',
  'Cơm gạo lứt': '500px-2014_uncooked_Thai_jasmine_rice.jpg'
};

export function usesIngredientPhoto(name, src) {
  const [first, second] = name.split(' + ');
  const file = ingredientImages[first];
  return Boolean(second && file && (!src || src.split('?')[0].endsWith('/' + file)));
}

function Grains({ brown, golden }) {
  const fill = brown ? '#af5847' : golden ? '#f4b932' : '#efe1c6';
  return (
    <g transform="translate(132 75) rotate(-26)">
      <ellipse rx="39" ry="44" fill={fill} />
      {Array.from({ length: 88 }, (_, i) => {
        const angle = i * 2.4;
        const x = Math.cos(angle) * Math.sqrt(i) * 3.8;
        const y = Math.sin(angle) * Math.sqrt(i) * 4.3;
        return <ellipse key={i} rx="3.6" ry="1.7" transform={'translate(' + x + ' ' + y + ') rotate(' + i * 37 + ')'}
          fill={brown ? '#efb58b' : '#fffefa'} opacity={i % 3 ? 0.92 : 0.48} />;
      })}
    </g>
  );
}

function Greens({ broccoli }) {
  return <g transform="translate(188 59)">
    {[-45, 0, 45, 90, 135].map((angle, i) => (
      <g key={angle} transform={'rotate(' + angle + ')'} fill={['#498b35', '#13604a', '#6aa132'][i % 3]}>
        {broccoli ? <>
          <path d="M-4 6L-7 -19H6L3 6Z" fill="#b5ce65" />
          <circle cy="-29" r="10" /><circle cx="8" cy="-22" r="9" /><circle cx="-9" cy="-22" r="9" />
          <path d="M-4 -33l5 -2m6 9l4 4" stroke="#9fc450" strokeWidth="3" strokeLinecap="round" />
        </> : <>
          <path d="M0 8Q-25 -12 1 -40Q20 -18 0 8" />
          <path d="M0 10L0 -27M0 -12L8 -21" stroke="#acc455" strokeWidth="2" fill="none" />
        </>}
      </g>
    ))}
  </g>;
}

function Protein({ tofu, fish, egg }) {
  if (tofu) return (
    <g transform="translate(182 113)">
      <ellipse rx="42" ry="27" fill="#d9552b" />
      {[[-22, -8], [0, -17], [20, -5], [6, 9], [-15, 12]].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ') rotate(' + i * 32 + ')'}>
          <rect x="-11" y="-10" width="22" height="23" rx="4" fill="#b94523" />
          <rect x="-11" y="-11" width="22" height="19" rx="4" fill="#ffb94a" />
          <path d="M-8 -6h14m-8 5h6" stroke="#ffe499" strokeWidth="3" />
          <path d="M-6 5l5 -6" stroke="#388249" strokeWidth="4" />
        </g>
      ))}
    </g>
  );
  if (egg) return (
    <g transform="translate(180 108) rotate(-16)">
      <path d="M-43 0Q-40 -24 0 -25Q35 -26 46 4Q10 47 -43 0" fill="#c8721e" />
      <path d="M-43 -6Q-28 -39 18 -25Q33 -20 46 0Q24 30 -43 -6" fill="#ffc342" />
      <path d="M-22 -10l9 3m5 -14l4 7m16 4l9 -5m-18 16l8 3m14 3l8 -3" stroke="#67802a" strokeWidth="4" />
    </g>
  );
  return (
    <g transform="translate(182 109) rotate(-21)">
      <path d="M-46 -18Q-12 -36 43 -17L36 15Q5 30 -42 17Z" fill={fish ? '#b64931' : '#844527'} />
      <path d="M-46 -18Q2 -42 43 -17L36 8Q0 25 -46 10Z" fill={fish ? '#fa8258' : '#da8f48'} />
      {[-33, -19, -5, 9, 23].map(x => (
        <path key={x} transform={'translate(' + x + ' 0)'} d="M0 -19q12 6 7 27"
          fill="none" stroke={fish ? '#ffd5ad' : '#904923'} strokeWidth="4" strokeLinecap="round" />
      ))}
    </g>
  );
}

function Slices({ fruit }) {
  return <g transform="translate(188 94) rotate(18)">
    {[-19, 0, 19].map(x => (
      <g key={x} transform={'translate(' + x + ' ' + Math.abs(x) / 2 + ')'}>
        <circle r="14" fill={fruit ? '#f3bd51' : '#528c40'} />
        <circle r="12" fill={fruit ? '#ffe8af' : '#dbef9f'} />
        <path d="M-4 -4L4 4M-4 4L4 -4" stroke={fruit ? '#dea752' : '#95ce74'} strokeWidth="3" />
      </g>
    ))}
  </g>;
}

export default function MealArt({ name }) {
  const brown = name.startsWith('Cơm gạo lứt');
  const breakfast = !name.startsWith('Cơm');
  const tofu = name.includes('Đậu phụ');
  const eggs = name.includes('Trứng rán');
  const fish = name.includes('Cá hồi');
  const background = breakfast ? '#f6e5cc' : brown ? '#d6e6e4' : '#e4ecd8';
  return (
    <svg className="dish-photo meal-art" aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill={background} />
      <path d="M-12 62L68 -15L196 180H31Z" fill="#fff" opacity=".48" />
      <path d="M6 33L107 184M13 29L114 180" stroke="#cfb998" strokeWidth="2" opacity=".5" />
      <path d="M245 177L280 16M254 179L288 18" stroke="#97603d" strokeWidth="5" strokeLinecap="round" />
      <circle cx="163" cy="95" r="81" fill="#344f44" opacity=".15" />
      <circle cx="160" cy="90" r="81" fill="#fffefa" />
      <circle cx="160" cy="90" r="73" fill="#f7f3e9" stroke="#d8d8c8" strokeWidth="2" />
      {breakfast ? <>
        {!name.startsWith('Bánh mì') && <g transform="translate(0 16)"><Grains golden={name.startsWith('Xôi xéo')} /></g>}
        {name.includes('gà xé') ? <Protein /> : <g transform="rotate(20 182 62)">
          <ellipse cx="182" cy="62" rx="30" ry="36" fill="#e3d6bc" />
          <ellipse cx="182" cy="60" rx="28" ry="35" fill="#fff" />
          <circle cx="182" cy="65" r="18" fill="#fa9f15" /><circle cx="176" cy="60" r="5" fill="#ffca43" />
        </g>}
        {name.startsWith('Bánh mì') && <g transform="rotate(-45 132 82)">
          <rect x="77" y="62" width="110" height="39" rx="19" fill="#d78635" />
          <path d="M107 72l10 20m14 -22l10 20m14 -20l9 19" stroke="#ffe0a1" strokeWidth="6" />
        </g>}
        <g transform="translate(-9 26)"><Slices fruit /></g>
        {name.includes('Đậu phộng') && [0, 1, 2, 3, 4, 5].map(i =>
          <ellipse key={i} cx={118 + 9 * i} cy={70 + (i % 3) * 9} rx="4" ry="7" fill="#ad6030" />)}
      </> : <>
        <Grains brown={brown} />
        {name.includes('sườn') ? <g transform="translate(2 -43)"><Slices /></g>
          : <Greens broccoli={name.includes('Bông cải')} />}
        <Protein tofu={tofu} fish={fish} egg={eggs} />
        {eggs && tofu && <g transform="translate(9 59) scale(.62)"><Protein egg /></g>}
      </>}
      <g transform="translate(65 137)">
        <circle r="22" fill="#fff" /><circle r="17" fill={breakfast ? '#b96e3b' : '#8c3923'} />
        <path d="M-12 2q4 -17 21 -11" stroke="#f0ae61" strokeWidth="3" fill="none" />
        {!breakfast && <path d="M-7 6l12 -9m-2 11l9 -7" stroke="#ff6041" strokeWidth="4" />}
      </g>
    </svg>
  );
}
