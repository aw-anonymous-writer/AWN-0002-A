document.addEventListener('DOMContentLoaded', () => {
  const orbs = document.querySelectorAll('.orb');
  const feedback = document.getElementById('color-feedback');
  if (!orbs.length || !feedback) return;

  const messages = {
    red: '炎と熱。破壊と情熱の赤。アークライト家の象徴的な色。',
    blue: '水と氷。流動と静止の青。冷静な制御を司る。',
    green: '風。自由と生命の緑。軽やかに空間を駆け抜ける。',
    brown: '土と鉱物。堅固と生成の茶。大地の重みを持つ。',
    yellow: '雷。瞬発と電撃の黄。刹那の力を放つ。',
    white: '光と治癒。浄化と再生の白。傷を癒やし闇を払う。',
    black: '闇と精神。隠蔽と支配の黒。影に潜む力。',
    colorless: '純粋な魔力そのもの。どの色へも変換できない白紙。だからこそ、何でも描ける。'
  };

  orbs.forEach(orb => {
    orb.addEventListener('click', () => {
      const color = orb.dataset.color;
      feedback.textContent = messages[color] || '';
      feedback.style.opacity = 0;
      setTimeout(() => { feedback.style.opacity = 1; }, 50);
      orb.style.transform = 'scale(1.15)';
      setTimeout(() => { orb.style.transform = ''; }, 300);
    });
  });
});
